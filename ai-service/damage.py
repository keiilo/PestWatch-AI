"""
Tantiya ng pinsala sa dahon (crop damage) gamit ang kulay (HSV) at hugis.

1. Hanapin ang PANGUNAHING dahon: ang pinakamalaking berdeng bahagi na malapit sa gitna.
   Punuin ang hugis nito (kasama ang mga mantsa at butas sa loob), at isama ang brown o
   dilaw na mantsa na nakadikit sa gilid. Hindi sinusukat ang background at lupa.
2. Sa loob ng dahon, lahat ng HINDI malusog na berde ay pinsala: brown o itim na mantsa,
   dilaw na bahagi, puting kinayod o amag, at mga butas (kita ang lupa sa likod).
3. damage_percent = napinsalang bahagi / buong dahon x 100

Pinakatama ito sa malapitang larawan ng isang dahon. Kapag maliit ang nakitang dahon
(hal. buong halaman o malayo), ibinabalik ang None para hindi magbigay ng maling numero.
"""

from __future__ import annotations

import cv2
import numpy as np
from PIL import Image

# Pinakamahabang gilid na ipoproseso (mas mabilis, sapat ang linaw)
WORK_SIZE = 480
# Kailangang hindi bababa sa ganitong bahagi ng larawan ang dahon para mapagkatiwalaan
MIN_LEAF_FRACTION = 0.08

# OpenCV HSV: H 0-179, S 0-255, V 0-255
# Malusog na berde. Mababa ang S dahil maabong-berde at mabalahibo ang dahon ng talong.
GREEN_H = (30, 90)
GREEN_MIN_S = 30
GREEN_MIN_V = 25
# Dilaw (chlorosis), kasama sa dahon pero pinsala
YELLOW_H = (16, 30)
YELLOW_MIN_S = 70
YELLOW_MIN_V = 130

# Pinakamaliit na bahagi ng malusog na berde sa loob ng "dahon" para ituring itong dahon
MIN_GREEN_SHARE = 0.3
# Lapad ng guhit sa paligid ng dahon kung saan hinahanap ang mantsa sa gilid
EDGE_BAND = 0.015
# Mas manipis dito (bahagi ng larawan) = itinuturing na ugat ng dahon, hindi pinsala
VEIN_WIDTH = 0.014
# Pinakamaikling guhit (pixels sa WORK_SIZE) na ituturing na ugat
VEIN_MIN_LENGTH = 12

# Antas ng pinsala ayon sa porsyento ng dahon:
# <3% wala (ugat at anino lang), 3-10% low, 10-25% moderate, 25%+ high
SEVERITY_THRESHOLDS = ((25.0, "high"), (10.0, "moderate"), (3.0, "low"), (0.0, "none"))


def _masks(rgb: np.ndarray):
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    h, s, v = cv2.split(hsv)
    green = (h >= GREEN_H[0]) & (h <= GREEN_H[1]) & (s >= GREEN_MIN_S) & (v >= GREEN_MIN_V)
    yellow = (h >= YELLOW_H[0]) & (h < YELLOW_H[1]) & (s >= YELLOW_MIN_S) & (v >= YELLOW_MIN_V)
    return green, yellow


def severity_for(percent: float) -> str:
    for threshold, level in SEVERITY_THRESHOLDS:
        if percent >= threshold:
            return level
    return "none"


def estimate_damage(image: Image.Image, debug: bool = False):
    """
    Ibinabalik ang {"damage_percent", "severity", "leaf_fraction"} o None kapag hindi
    mapagkatiwalaan (walang malinaw na dahon sa larawan).
    Kapag debug=True, kasama rin ang larawang may pulang marka sa pinsala ("overlay").
    """
    rgb = np.asarray(image.convert("RGB"))
    scale = WORK_SIZE / max(rgb.shape[:2])
    if scale < 1:
        rgb = cv2.resize(rgb, (int(rgb.shape[1] * scale), int(rgb.shape[0] * scale)), interpolation=cv2.INTER_AREA)
    rgb = cv2.GaussianBlur(rgb, (3, 3), 0)

    green, yellow = _masks(rgb)
    h, w = green.shape

    # 1. Pangunahing dahon gamit ang GrabCut: hinihiwalay ang subject (ang dahong kinunan,
    #    karaniwang nasa gitna) sa background, gamit ang kulay at ang posisyon.
    plant = cv2.morphologyEx(
        (green | yellow).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    ) > 0
    gc = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    my, mx = int(h * 0.12), int(w * 0.12)
    center = np.zeros((h, w), bool)
    center[my:h - my, mx:w - mx] = True
    gc[plant & center] = cv2.GC_PR_FGD
    # Malapit sa gitna at berde: siguradong dahon
    cy0, cx0 = int(h * 0.35), int(w * 0.35)
    core = np.zeros((h, w), bool)
    core[cy0:h - cy0, cx0:w - cx0] = True
    gc[green & core] = cv2.GC_FGD
    # Gilid ng larawan na hindi berde: siguradong background
    border = ~center
    gc[border & ~plant] = cv2.GC_BGD
    if not (gc == cv2.GC_FGD).any():
        return None
    try:
        cv2.grabCut(rgb, gc, None, np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64), 3, cv2.GC_INIT_WITH_MASK)
    except cv2.error:
        return None
    subject = ((gc == cv2.GC_FGD) | (gc == cv2.GC_PR_FGD)).astype(np.uint8)
    # Pinakamalaking piraso lang ng subject
    n, labels, stats, _ = cv2.connectedComponentsWithStats(subject, connectivity=8)
    if n <= 1:
        return None
    main = (labels == 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)

    # 2. Punuin ang hugis ng dahon: kasama ang mga mantsa at butas na NAPAPALIGIRAN nito
    contours, _ = cv2.findContours(main, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    leaf_u8 = np.zeros((h, w), np.uint8)
    cv2.drawContours(leaf_u8, contours, -1, 1, thickness=cv2.FILLED)

    # 3. Mantsa sa GILID ng dahon (brown o dilaw na nakadikit sa gilid): sa loob lang ng
    #    manipis na guhit at ng convex hull ng dahon, para hindi maisama ang lupa sa malayo
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)
    hh, ss, vv = cv2.split(hsv)
    lesion_color = (hh <= 30) & (ss >= 60) & (vv >= 50) & (vv <= 235)
    band = max(3, int(max(h, w) * EDGE_BAND)) | 1
    near_leaf = cv2.dilate(leaf_u8, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (band, band))) > 0
    hull = np.zeros((h, w), np.uint8)
    cv2.drawContours(hull, [cv2.convexHull(np.vstack(contours))], -1, 1, thickness=cv2.FILLED)
    leaf = (leaf_u8 > 0) | (lesion_color & near_leaf & (hull > 0))

    leaf_fraction = float(leaf.mean())
    if leaf_fraction < MIN_LEAF_FRACTION:
        return None

    damaged = leaf & ~green
    # Ugat ng dahon: MANIPIS na guhit na maputlang berde/abo o lila (lila ang ugat ng talong).
    # Hindi ito pinsala; ang makakapal na mantsa, butas at kumpol ng insekto ay nananatili.
    vein_color = ((hh >= 25) & (hh <= 95) & (ss >= 8) & (vv >= 60)) | ((hh >= 120) & (ss >= 20) & (vv >= 40))
    vein_candidates = (damaged & vein_color).astype(np.uint8)
    k = max(5, int(max(h, w) * VEIN_WIDTH)) | 1
    thick = cv2.morphologyEx(vein_candidates, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))) > 0
    thin = ((vein_candidates > 0) & ~thick).astype(np.uint8)
    # Mahahabang guhit lang ang ugat; ang bilugang batik (hal. kinayod ng beetle) ay pinsala pa rin
    n, labels, stats, _ = cv2.connectedComponentsWithStats(thin, connectivity=8)
    veins = np.zeros(n, bool)
    for i in range(1, n):
        bw, bh, area = stats[i, cv2.CC_STAT_WIDTH], stats[i, cv2.CC_STAT_HEIGHT], stats[i, cv2.CC_STAT_AREA]
        long_side = max(bw, bh)
        elongated = long_side >= 3 * max(1, min(bw, bh))
        sparse = area < 0.35 * bw * bh  # pahilis o paliko na guhit (maliit ang laman ng kahon)
        veins[i] = long_side >= VEIN_MIN_LENGTH and (elongated or sparse)
    damaged &= ~veins[labels]
    # Alisin ang maliliit na tuldok (ingay, kislap ng liwanag)
    damaged = cv2.morphologyEx(
        damaged.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    ) > 0

    # Kapag halos walang malusog na berde sa "dahon", malamang hindi ito dahon (hal. hayop,
    # bagay) o tuyo na: walang ibibigay na numero kaysa magbigay ng maling 90%+
    if float((leaf & green).sum()) / float(leaf.sum()) < MIN_GREEN_SHARE:
        return None

    percent = round(float(damaged.sum()) / float(leaf.sum()) * 100, 1)
    result = {
        "damage_percent": percent,
        "severity": severity_for(percent),
        "leaf_fraction": round(leaf_fraction, 3),
        # Para sa render_marked (hindi ipinapadala sa JSON)
        "_leaf": leaf,
        "_damaged": damaged,
    }
    if debug:
        overlay = rgb.copy()
        overlay[~leaf] = (overlay[~leaf] * 0.35).astype(np.uint8)
        overlay[damaged] = (255, 0, 0)
        result["overlay"] = Image.fromarray(overlay)
    return result


# Kulay ng mga marka (RGB)
LEAF_COLOR = (46, 204, 113)
DAMAGE_COLOR = (231, 76, 60)
MARKED_SIZE = 1024
# Ilang kahon ng pinsala ang iguguhit (pinakamalalaki muna)
MAX_BOXES = 12


def render_marked(image: Image.Image, damage: dict, title: str) -> Image.Image:
    """
    Larawang may marka para sa result screen: berdeng balangkas ng dahon, pulang highlight
    at kahon sa bawat napinsalang bahagi, at label sa itaas (hal. "Leaf Spot 91% | Damage 12%").
    """
    rgb = np.asarray(image.convert("RGB"))
    scale = MARKED_SIZE / max(rgb.shape[:2])
    if scale < 1:
        rgb = cv2.resize(rgb, (int(rgb.shape[1] * scale), int(rgb.shape[0] * scale)), interpolation=cv2.INTER_AREA)
    out = rgb.copy()
    h, w = out.shape[:2]
    leaf = cv2.resize(damage["_leaf"].astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST)
    damaged = cv2.resize(damage["_damaged"].astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST)
    thick = max(2, w // 300)

    # Bahagyang padilimin ang labas ng dahon para lumitaw ang sinukat na bahagi
    out[leaf == 0] = (out[leaf == 0] * 0.55).astype(np.uint8)
    # Mapulang highlight sa napinsalang bahagi
    tint = out.copy()
    tint[damaged > 0] = DAMAGE_COLOR
    out = cv2.addWeighted(tint, 0.45, out, 0.55, 0)

    # Balangkas ng dahon
    contours, _ = cv2.findContours(leaf, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cv2.drawContours(out, contours, -1, LEAF_COLOR, thick)

    # Kahon sa bawat malaking napinsalang bahagi
    n, _, stats, _ = cv2.connectedComponentsWithStats(damaged, connectivity=8)
    min_area = max(30, int(leaf.sum() * 0.002))
    boxes = sorted((stats[i] for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] >= min_area),
                   key=lambda s: -int(s[cv2.CC_STAT_AREA]))[:MAX_BOXES]
    for x, y, bw, bh, _area in boxes:
        pad = thick * 2
        cv2.rectangle(out, (max(0, x - pad), max(0, y - pad)), (min(w - 1, x + bw + pad), min(h - 1, y + bh + pad)),
                      DAMAGE_COLOR, thick)

    # Label sa itaas na kaliwa
    font = cv2.FONT_HERSHEY_SIMPLEX
    fs = max(0.6, w / 1100)
    ft = max(1, thick - 1)
    (tw, th), base = cv2.getTextSize(title, font, fs, ft)
    cv2.rectangle(out, (0, 0), (tw + 20, th + base + 18), (20, 20, 20), cv2.FILLED)
    cv2.putText(out, title, (10, th + 9), font, fs, (255, 255, 255), ft, cv2.LINE_AA)
    return Image.fromarray(out)
