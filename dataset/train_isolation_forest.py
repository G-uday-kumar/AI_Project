import pandas as pd
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

# Load dataset
df = pd.read_csv("aquaguard_core_ml_dataset.csv")

# Select input features
features = [
    "DO (mg/L)",
    "pH",
    "Temp (in °C)"
]

X = df[features]

# Scale the data
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# Create Isolation Forest model
model = IsolationForest(
    n_estimators=100,
    contamination="auto",
    random_state=42
)

# Train the model
model.fit(X_scaled)

# Predict anomalies
df["anomaly_prediction"] = model.predict(X_scaled)

# Convert predictions into readable labels
df["anomaly_status"] = df["anomaly_prediction"].map({
    1: "Normal",
    -1: "Anomaly"
})

# Save results
df.to_csv("aquaguard_anomaly_results.csv", index=False)

# Display results
print("AQUAGUARD ISOLATION FOREST RESULTS")

print("\nTotal records:", len(df))

print("\nPrediction summary:")
print(df["anomaly_status"].value_counts())

print("\nAnomaly percentage:")
print(
    round(
        (df["anomaly_status"] == "Anomaly").mean() * 100,
        2
    ),
    "%"
)

print("\nResults saved successfully!")