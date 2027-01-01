import math

import joblib
import pandas as pd
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# Load the trained model once
try:
    model = joblib.load("model.joblib")
except Exception as error:
    print("Could not load model:", error)
    model = None


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/predict", methods=["POST"])
def predict():
    if model is None:
        return jsonify(error="Model is not available."), 500

    data = request.get_json(silent=True)
    if not isinstance(data, dict) or "hours" not in data:
        return jsonify(error="Please enter study hours."), 400

    try:
        hours = float(data["hours"])
    except (TypeError, ValueError):
        return jsonify(error="Study hours must be a number."), 400

    if not math.isfinite(hours) or hours < 0 or hours > 10:
        return jsonify(error="Enter hours between 0 and 10."), 400

    try:
        prediction = model.predict(pd.DataFrame({"Study_Hours": [hours]}))[0]
    except Exception:
        return jsonify(error="Prediction failed."), 500

    marks = max(0, min(100, float(prediction)))
    return jsonify(hours=hours, predicted_marks=round(marks, 2))


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
