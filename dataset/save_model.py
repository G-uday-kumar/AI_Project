import pandas as pd
import joblib
import os

from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import IsolationForest

# Load the same dataset used for training
df = pd.read_csv("aquaguard_core_ml_dataset.csv")

features = ["DO (mg/L)", "pH", "Temp (in °C)"]

X = df[features]

# Scale the data
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Train the same Isolation Forest model
model = IsolationForest(
    n_estimators=100,
    contamination="auto",
    random_state=42
)

model.fit(X_scaled)

# Verify against previous results
new_predictions = model.predict(X_scaled)

old_results = pd.read_csv("aquaguard_scored_results.csv")

mismatches = (new_predictions != old_results["prediction"]).sum()

print("MODEL SAVE VERIFICATION")
print("Total records:", len(df))
print("Prediction mismatches:", mismatches)

if mismatches == 0:

    # Save model and scaler together
    os.makedirs("../ml", exist_ok=True)

    artifact = {
        "scaler": scaler,
        "model": model,
        "features": features
    }

    joblib.dump(
        artifact,
        "../ml/aquaguard_anomaly_model.joblib"
    )

    print("\nModel and scaler saved successfully!")
    print("Location: ml/aquaguard_anomaly_model.joblib")

else:
    print("\nVerification failed. Model was not saved.")