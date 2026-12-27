
import joblib
import pandas as pd
from pathlib import Path

from app.ml.prediction_service import predict_anomaly

ML_DIR = Path(__file__).resolve().parent

# Load trained models
rf_artifact = joblib.load(ML_DIR / "random_forest_model.joblib")
xgb_artifact = joblib.load(ML_DIR / "xgboost_model.joblib")

rf_model = rf_artifact["model"]
xgb_model = xgb_artifact["model"]

FEATURES = ["do", "ph", "temperature"]


def predict_with_models(do, ph, temperature):

    input_data = pd.DataFrame(
        [[do, ph, temperature]],
        columns=FEATURES
    )

    # 1. Isolation Forest
    isolation_result = predict_anomaly(
        do=do,
        ph=ph,
        temperature=temperature
    )

    isolation_prediction = isolation_result["prediction"]

    # 2. Random Forest
    rf_prediction = int(rf_model.predict(input_data)[0])
    rf_probability = float(
        rf_model.predict_proba(input_data)[0][1]
    )

    # 3. XGBoost
    xgb_prediction = int(xgb_model.predict(input_data)[0])
    xgb_probability = float(
        xgb_model.predict_proba(input_data)[0][1]
    )

    rf_status = "Anomaly" if rf_prediction == 1 else "Normal"
    xgb_status = "Anomaly" if xgb_prediction == 1 else "Normal"

    # Three-model majority voting
    predictions = [
        isolation_prediction,
        rf_status,
        xgb_status
    ]

    anomaly_votes = predictions.count("Anomaly")
    normal_votes = predictions.count("Normal")

    combined_prediction = (
        "Anomaly" if anomaly_votes >= 2 else "Normal"
    )

    return {
        "isolation_forest": isolation_result,

        "random_forest": {
            "prediction": rf_status,
            "anomaly_probability": round(rf_probability, 4)
        },

        "xgboost": {
            "prediction": xgb_status,
            "anomaly_probability": round(xgb_probability, 4)
        },

        "combined_prediction": combined_prediction,
        "anomaly_votes": anomaly_votes,
        "normal_votes": normal_votes,
        "total_models": 3
    }
