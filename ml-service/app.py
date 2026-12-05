"""SkinSense ML service.
POST /predict  (multipart field "image")  ->  {condition, confidence, top3, demo}
If model/skin_model.keras exists it is used. Otherwise the service runs in DEMO mode
(deterministic fake predictions) so you can test the whole app before training.
"""
import hashlib, io, json, os
import numpy as np
from flask import Flask, jsonify, request
from flask_cors import CORS
from PIL import Image

app = Flask(__name__)
CORS(app)

BASE = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE, "model", "skin_model.keras")
CLASSES = json.load(open(os.path.join(BASE, "class_names.json")))

model = None
if os.path.exists(MODEL_PATH):
    import tensorflow as tf
    model = tf.keras.models.load_model(MODEL_PATH)
    print("Loaded trained model:", MODEL_PATH)
else:
    print("No trained model found -> running in DEMO mode")


def preprocess(raw):
    img = Image.open(io.BytesIO(raw)).convert("RGB").resize((224, 224))
    arr = np.asarray(img, dtype="float32")
    arr = arr / 127.5 - 1.0  # same scaling as MobileNetV2 preprocess_input
    return np.expand_dims(arr, 0)


def demo_probs(raw):
    seed = int(hashlib.sha256(raw).hexdigest(), 16) % (2**32)
    rng = np.random.default_rng(seed)
    p = rng.dirichlet(np.ones(len(CLASSES)) * 0.4)
    return p


@app.get("/health")
def health():
    return jsonify(status="ok", demo=model is None)


@app.post("/predict")
def predict():
    f = request.files.get("image")
    if not f:
        return jsonify(error="No image uploaded"), 400
    raw = f.read()
    try:
        x = preprocess(raw)
    except Exception:
        return jsonify(error="File is not a valid image"), 400

    probs = model.predict(x, verbose=0)[0] if model is not None else demo_probs(raw)
    order = np.argsort(probs)[::-1]
    top3 = [{"condition": CLASSES[i], "confidence": round(float(probs[i]), 4)} for i in order[:3]]
    return jsonify(condition=top3[0]["condition"], confidence=top3[0]["confidence"],
                   top3=top3, demo=model is None)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=False)
