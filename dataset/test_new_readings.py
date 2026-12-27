import joblib
import pandas as pd

# Load saved model
artifact = joblib.load("../ml/aquaguard_anomaly_model.joblib")

scaler = artifact["scaler"]
model = artifact["model"]
features = artifact["features"]

# Two sample readings (not taken from the training dataset)
new_readings = pd.DataFrame([
    [6.5, 8.2, 29.5],
    [2.0, 8.8, 34.0]
], columns=features)

# Scale and predict
scaled_readings = scaler.transform(new_readings)

predictions = model.predict(scaled_readings)
scores = model.decision_function(scaled_readings)

print("NEW POND READINGS TEST")

for i in range(len(new_readings)):
    print(f"\nSample {i + 1}")
    print(new_readings.iloc[i].to_dict())
    print("Prediction:", "Anomaly" if predictions[i] == -1 else "Normal")
    print("Anomaly score:", round(scores[i], 5))