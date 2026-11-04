
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps
import onnxruntime as ort
import numpy as np
import io
import os

app = FastAPI(title="PestWatch AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "best.onnx")

CLASSES = [
    "aphids",
    "fruitshootborer",
    "healthy",
    "leafhopper",
    "leafspot",
    "other defect",
    "whiteflies"
]

session = ort.InferenceSession(
    MODEL_PATH,
    providers=["CPUExecutionProvider"]
)

input_name = session.get_inputs()[0].name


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

        scores = outputs[0][0].astype(np.float32)

        scores = scores - np.max(scores)

        probabilities = (
            np.exp(scores) / np.sum(np.exp(scores))
        )

        predicted_index = int(np.argmax(probabilities))

        confidence = float(
            probabilities[predicted_index]
        )

        return {
            "success": True,
            "prediction": CLASSES[predicted_index],
            "confidence": confidence,
            "confidence_percent": round(
                confidence * 100, 2
            )
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
