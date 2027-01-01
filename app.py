import math
import os

import joblib
import pandas as pd
from flask import Flask, jsonify, render_template, request
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

app = Flask(__name__)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

try:
    model = joblib.load(os.path.join(BASE_DIR, "model.joblib"))
except Exception as error:
    print("Could not load model:", error)
    model = None


def predict_marks(hours_list):
    return model.predict(pd.DataFrame({"Study_Hours": hours_list}))


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/stats")
def stats():
    if model is None:
        return jsonify(error="Model is not available."), 500
    try:
        df = pd.read_csv(os.path.join(BASE_DIR, "student_marks.csv"))
        # Same split as the training notebook
        X_train, X_test, y_train, y_test = train_test_split(
            df[["Study_Hours"]], df["Marks"], test_size=0.2, random_state=42
        )
        y_pred = model.predict(X_test)
        ends = [float(df["Study_Hours"].min()), float(df["Study_Hours"].max())]
        line = [{"x": x, "y": float(y)}
                for x, y in zip(ends, predict_marks(ends))]

        def points(X, y):
            return [{"x": float(a), "y": float(b)}
                    for a, b in zip(X["Study_Hours"], y)]

        return jsonify(
            mae=float(mean_absolute_error(y_test, y_pred)),
            mse=float(mean_squared_error(y_test, y_pred)),
            r2=float(r2_score(y_test, y_pred)),
            slope=float(model.coef_[0]),
            intercept=float(model.intercept_),
            train=points(X_train, y_train),
            test=points(X_test, y_test),
            line=line,
        )
    except Exception as error:
        print("Stats error:", error)
        return jsonify(error="Could not load model statistics."), 500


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
        prediction = predict_marks([hours])[0]
    except Exception:
        return jsonify(error="Prediction failed."), 500

    marks = max(0, min(100, float(prediction)))
    return jsonify(hours=hours, predicted_marks=round(marks, 2))


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
