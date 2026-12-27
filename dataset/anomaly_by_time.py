import pandas as pd

df = pd.read_csv("aquaguard_anomaly_results.csv")

print("ANOMALY DISTRIBUTION BY MEASUREMENT TYPE")

summary = pd.crosstab(
    df["Type"],
    df["anomaly_status"]
)

summary["Total"] = summary.sum(axis=1)

summary["Anomaly Rate (%)"] = (
    summary["Anomaly"] / summary["Total"] * 100
)

print(summary.round(2))

print("\nANOMALY COUNTS BY MEASUREMENT TYPE")

print(
    df[df["anomaly_status"] == "Anomaly"]
    ["Type"]
    .value_counts(dropna=False)
)

print("\nMISSING MEASUREMENT TYPES")

print(df["Type"].isna().sum())