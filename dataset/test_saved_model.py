import pandas as pd
import joblib

# Load saved model and scaler
artifact = joblib.load("../ml/aquaguard_anomaly_model.joblib")

scaler = artifact["scaler"]
model = artifact["model"]
features = artifact["features"]

# Load dataset
df = pd.read_csv("aquaguard_core_ml_dataset.csv")

# Select first 5 records
sample = df[features].head(5)

# Scale readings
sample_scaled = scaler.transform(sample)

# Predict
predictions = model.predict(sample_scaled)
scores = model.decision_function(sample_scaled)

print("SAVED MODEL TEST")

for i in range(len(sample)):
    status = "Anomaly" if predictions[i] == -1 else "Normal"

    print(f"\nRecord {i + 1}")
    print("DO:", sample.iloc[i, 0])
    print("pH:", sample.iloc[i, 1])
    print("Temperature:", sample.iloc[i, 2])
    print("Prediction:", status)
    print("Anomaly score:", round(scores[i], 5))

print("\nSaved model loaded and tested successfully!")