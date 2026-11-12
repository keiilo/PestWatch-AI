
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageFilter, ImageOps
import onnxruntime as ort
import numpy as np
import ast
import base64
import io
import os
import re

from damage import estimate_damage, render_marked

app = FastAPI(title="PestWatch AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "best.onnx")

# Ginagamit lang kapag walang "names" sa metadata ng model.
FALLBACK_CLASSES = [
    "aphids",
    "fruit_shoot_borer",
    "healthy",
    "leafhopper",
    "leaf_spot",
    "other_defect",
    "whiteflies"
]

# Mga lumang pangalan sa model -> pangalan sa `pests.name` ng Laravel DB.
LABEL_ALIASES = {
    "fruitshootborer": "fruit_shoot_borer",
    "leafspot": "leaf_spot",
}

# Hangganan para sa "masyadong madilim o malabo" na babala sa app.
MIN_BRIGHTNESS = 40.0
MIN_SHARPNESS = 100.0

session = ort.InferenceSession(
    MODEL_PATH,
    providers=["CPUExecutionProvider"]
)

input_name = session.get_inputs()[0].name


def to_db_name(label: str) -> str:
    """Gawing snake_case na tugma sa `pests.name` (hal. "other defect" -> other_defect)."""
    slug = re.sub(r"[^a-z0-9]+", "_", label.strip().lower()).strip("_")
    return LABEL_ALIASES.get(slug, slug)


def load_classes() -> list:
    """
    Basahin ang mga class mula mismo sa model (Ultralytics "names" metadata), para laging
    tugma ang pagkakasunod sa output ng model kahit palitan ang best.onnx.
    """
    names = session.get_modelmeta().custom_metadata_map.get("names")
    if not names:
        return FALLBACK_CLASSES
    mapping = ast.literal_eval(names)  # hal. "{0: 'aphids', 1: 'fruit_rot', ...}"
    return [to_db_name(mapping[i]) for i in sorted(mapping)]


# Ang index ng bawat pangalan ay ang output index ng model.
CLASSES = load_classes()


def assess_quality(image: Image.Image):
    """Tantiyahin kung sapat ang liwanag at linaw ng litrato."""
    gray = image.convert("L")
    brightness = float(np.asarray(gray, dtype=np.float32).mean())
    # FIND_EDGES ay Laplacian-ish; mababa ang variance kapag malabo.
    edges = np.asarray(
        gray.filter(ImageFilter.FIND_EDGES), dtype=np.float32
    )
    sharpness = float(edges.var())

    ok = brightness >= MIN_BRIGHTNESS and sharpness >= MIN_SHARPNESS

    return ok, {
        "brightness": round(brightness, 1),
        "sharpness": round(sharpness, 1),
    }


def to_probabilities(output: np.ndarray) -> np.ndarray:
    """
    Gawing probabilities ang output ng model.

    Ang YOLOv8-cls na ONNX export ay may softmax na sa loob ng model, kaya
    probabilities na ang output (sum = 1). Kapag sinoftmax pa ulit, lumiliit
    ang confidence (hal. 98% -> 31%) at laging "low confidence" sa app.
    Kaya magso-softmax lang tayo kapag raw scores (logits) ang output.
    """
    scores = np.asarray(output, dtype=np.float32)

    if scores.min() >= 0 and abs(float(scores.sum()) - 1.0) < 1e-3:
        return scores

    scores = scores - np.max(scores)
    exp = np.exp(scores)

    return exp / np.sum(exp)


@app.get("/")
def home():
    return {
        "message": "PestWatch AI API is running!",
        "classes": CLASSES
    }


@app.get("/classes")
def get_classes():
    return {"classes": CLASSES}


@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    try:
        image_bytes = await file.read()

        image = Image.open(
            io.BytesIO(image_bytes)
        )

        # Camera captures keep a 90deg EXIF rotation tag; PIL does not apply it.
        # Without this the model receives a sideways photo and misclassifies it.
        image = ImageOps.exif_transpose(image)

        # Quality check sa orihinal na litrato, bago ang resize.
        quality_ok, quality = assess_quality(image)
        original = image

        # Ultralytics classify_transforms resizes with BILINEAR, Pillow's default
        # resample is BICUBIC - match the training/validation pipeline.
        image = image.convert("RGB").resize(
            (224, 224), Image.BILINEAR
        )

        img = np.array(image).astype(np.float32) / 255.0

        img = np.transpose(img, (2, 0, 1))

        img = np.expand_dims(img, axis=0)

        outputs = session.run(
            None,
            {input_name: img}
        )

        probabilities = to_probabilities(outputs[0][0])

        predicted_index = int(np.argmax(probabilities))

        confidence = float(
            probabilities[predicted_index]
        )

        label = CLASSES[predicted_index]
        confidence_percent = round(confidence * 100, 2)
        confidence = round(confidence, 4)

        # Crop damage: tantiya ng napinsalang bahagi ng dahon + larawang may marka.
        # Hindi sinusukat kapag hindi talong o bagsak sa quality check.
        damage = None
        marked_image = None
        if quality_ok and label != "not_eggplant":
            damage = estimate_damage(original)
        if damage is not None:
            # Malusog: walang antas ng pinsala kahit may anino o ugat na nabilang
            if label == "healthy":
                damage["severity"] = "none"
            name = label.replace("_", " ").title()
            # Hindi sigurado ang AI (< 60%): pinsala lang ang ilalagay sa label
            title = (
                f"{name} {confidence_percent:.0f}% | Damage {damage['damage_percent']}%"
                if confidence >= 0.6
                else f"Damage {damage['damage_percent']}%"
            )
            buffer = io.BytesIO()
            render_marked(original, damage, title).save(buffer, format="JPEG", quality=85)
            marked_image = base64.b64encode(buffer.getvalue()).decode("ascii")

        # `label`, `detections`, at `quality_ok` ang ginagamit ng Laravel
        # (ScanAnalyzer / ScanController); `prediction` + `confidence_percent`
        # ang direktang binabasa ng mobile app.
        return {
            "success": True,
            "quality_ok": quality_ok,
            "quality": quality,
            "label": label,
            "prediction": label,
            "confidence": confidence,
            "confidence_percent": confidence_percent,
            "detections": [
                {
                    "label": label,
                    "confidence": confidence,
                    # Classification lang ang model: walang bounding box.
                    "bbox": None,
                }
            ],
            # Crop damage (None kapag walang malinaw na dahon o hindi talong)
            "damage_percent": damage["damage_percent"] if damage else None,
            "severity": damage["severity"] if damage else None,
            # JPEG (base64) na may balangkas ng dahon at marka sa pinsala
            "marked_image": marked_image,
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
