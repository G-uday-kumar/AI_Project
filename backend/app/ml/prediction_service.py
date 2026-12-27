import joblib
import pandas as pd
from pathlib import Path

# Locate the saved model
MODEL_PATH = Path(__file__).parent / "aquaguard_anomaly_model.joblib"

# Load model artifact
artifact = joblib.load(MODEL_PATH)

scaler = artifact["scaler"]
model = artifact["model"]
features = artifact["features"]


def predict_anomaly(do, ph, temperature):

    # Prepare input
    input_data = pd.DataFrame(
        [[do, ph, temperature]],
        columns=features
    )

    # Scale input
    scaled_data = scaler.transform(input_data)

    # Predict
    prediction = model.predict(scaled_data)[0]
    score = model.decision_function(scaled_data)[0]

    # Convert prediction
    status = "Anomaly" if prediction == -1 else "Normal"

    return {
        "prediction": status,
        "anomaly_score": round(float(score), 5)
    }