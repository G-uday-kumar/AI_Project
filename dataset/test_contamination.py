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

contamination_values = [0.05, 0.10, 0.15, 0.20]

print("CONTAMINATION EXPERIMENT")
print("Total records:", len(df))

for value in contamination_values:

    model = IsolationForest(
        n_estimators=100,
        contamination=value,
        random_state=42
    )

    predictions = model.fit_predict(X_scaled)

    anomaly_count = (predictions == -1).sum()

    percentage = anomaly_count / len(df) * 100

    print(
        f"\nContamination: {value * 100:.0f}%"
    )

    print("Anomalies detected:", anomaly_count)

    print("Actual percentage:", round(percentage, 2), "%")