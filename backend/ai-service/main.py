from fastapi import FastAPI, UploadFile
import random

app = FastAPI()

@app.post("/predict")
async def predict(file: UploadFile):
    label = random.choice(["aphids", "whiteflies", "leaf_spot", "fruit_shoot_borer"])
    return {
        "quality_ok": True,
        "detections": [{"label": label, "confidence": 0.85, "bbox": [100, 100, 200, 200]}],
        "damage_percent": 18.4,
        "severity": "moderate",
    }