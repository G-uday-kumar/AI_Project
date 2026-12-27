import pandas as pd

df = pd.read_csv("aquaguard_anomaly_results.csv")

# Select only detected anomalies
anomalies = df[df["anomaly_status"] == "Anomaly"]

print("TOTAL ANOMALIES:", len(anomalies))

print("\nFIRST 20 DETECTED ANOMALIES")

print(
    anomalies[
        [
            "pond_id",
            "region",
            "DO (mg/L)",
            "pH",
            "Temp (in °C)"
        ]
    ].head(20).to_string(index=False)
)

print("\nREGION-WISE ANOMALIES")

print(anomalies["region"].value_counts())

print("\nANOMALY STATISTICAL SUMMARY")

print(
    anomalies[
        ["DO (mg/L)", "pH", "Temp (in °C)"]
    ].describe()
)