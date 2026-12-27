import pandas as pd

df = pd.read_csv("aquaguard_anomaly_results.csv")

features = [
    "DO (mg/L)",
    "pH",
    "Temp (in °C)"
]

print("NORMAL VS ANOMALY COMPARISON")

for status in ["Normal", "Anomaly"]:

    data = df[df["anomaly_status"] == status]

    print("\n", status)
    print("Records:", len(data))

    print(data[features].describe().round(2))

print("\nREGIONAL ANOMALY RATES")

region_summary = pd.crosstab(
    df["region"],
    df["anomaly_status"]
)

region_summary["Anomaly Rate (%)"] = (
    region_summary["Anomaly"] /
    region_summary.sum(axis=1) * 100
)

print(region_summary.round(2))

print("\nTOP PONDS WITH REPEATED ANOMALIES")

print(
    df[df["anomaly_status"] == "Anomaly"]
    ["pond_id"]
    .value_counts()
    .head(10)
)