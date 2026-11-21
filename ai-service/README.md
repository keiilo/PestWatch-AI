# PestWatch AI: AI Service (FastAPI)

Classifies an eggplant photo into one of 20 classes and estimates the crop damage. The Laravel backend and the mobile app call it.

- **Stack:** Python 3.12+, FastAPI, Uvicorn, ONNX Runtime, OpenCV (headless), Pillow, NumPy
- **Model:** `best.onnx` (YOLOv8s-cls v3, field fine-tuned). Class names are read from the model's metadata, so a new model works without code changes.

## Run

```bash
python -m venv .venv
.venv/Scripts/pip install -r requirements.txt                       # macOS/Linux: .venv/bin/pip
.venv/Scripts/python -m uvicorn main:app --host 0.0.0.0 --port 8001  # macOS/Linux: .venv/bin/python
```

Use `python -m uvicorn` (not the `uvicorn.exe` in the venv) so the right Python and OpenCV are used. On the server it runs as the `pestwatch-ai` systemd service on `127.0.0.1:8001` ([DEPLOY.md](../DEPLOY.md)).

## Endpoints

| Method | Path | Returns |
|---|---|---|
| GET | `/` | Status message and the class list |
| GET | `/classes` | The 20 class names, in the model's output order |
| POST | `/predict` | Form-data `file` (image). See below. |

`POST /predict` response:

| Field | Meaning |
|---|---|
| `prediction` / `label` | Top class (e.g. `aphids`, `healthy`, `not_eggplant`) |
| `confidence`, `confidence_percent` | Probability of the top class (the app shows "Not recognized" under 60%) |
| `quality_ok`, `quality` | Brightness and sharpness check (dark or blurry photos fail) |
| `damage_percent`, `severity` | Crop damage estimate (null when no clear leaf or not eggplant) |
| `marked_image` | Base64 JPEG with the leaf outline and the damaged areas marked |
| `detections` | Same top class in the list format the backend stores |

## How it works

1. **Preprocessing:** EXIF rotation is applied, then the photo is resized to 224×224 (bilinear) and scaled to 0–1, matching training.
2. **Classification:** the ONNX model returns probabilities for the 20 classes.
3. **Quality check:** brightness and edge sharpness on the original photo.
4. **Crop damage** (`damage.py`, skipped for `not_eggplant`):
   - the main leaf is separated from the background with OpenCV GrabCut;
   - damaged areas are the non-green (brown, yellow, spotted) parts of the leaf, in HSV colour space;
   - thin leaf veins are filtered out so they are not counted as damage;
   - if green covers less than 30% of the leaf area, no estimate is made.

| Damage | Severity |
|---|---|
| under 3% | none |
| 3–10% | low |
| 10–25% | moderate |
| 25% and up | high |

A `healthy` result always gets severity `none`.

## Updating the model

Copy the new `best.onnx` here (keep the old one under another name, e.g. `best_v2.onnx`; `best_v*.onnx` files are ignored by git), then restart the service. Check `GET /classes` to confirm the new classes and order.
