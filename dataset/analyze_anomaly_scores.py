import pandas as pd

from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

df = pd.read_csv("aquaguard_core_ml_dataset.csv")

features = [
    "DO (mg/L)",
    "pH",
    "Temp (in °C)"
]

X = df[features]

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

model = IsolationForest(
    n_estimators=100,
    contamination="auto",
    random_state=42
)

model.fit(X_scaled)

# Calculate anomaly scores
df["anomaly_score"] = model.decision_function(X_scaled)

# Add predictions
df["prediction"] = model.predict(X_scaled)

print("ANOMALY SCORE ANALYSIS")

print("\nScore statistics:")
print(df["anomaly_score"].describe().round(4))

print("\nAverage score by prediction:")

print(
    df.groupby("prediction")["anomaly_score"]
    .mean()
    .round(4)
)

print("\nMOST UNUSUAL 10 RECORDS:")

print(
    df.nsmallest(10, "anomaly_score")[
        features + ["anomaly_score"]
    ].to_string(index=False)
)

# Save scored records
df.to_csv("aquaguard_scored_results.csv", index=False)

print("\nSaved: aquaguard_scored_results.csv")