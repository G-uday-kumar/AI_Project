import pandas as pd

df = pd.read_csv("aquaguard_anomaly_results.csv")

# Group records by pond
pond_summary = df.groupby("pond_id").agg(
    Total_Records=("anomaly_status", "count"),
    Anomaly_Count=(
        "anomaly_status",
        lambda x: (x == "Anomaly").sum()
    )
)

# Calculate anomaly percentage
pond_summary["Anomaly_Rate_Percent"] = (
    pond_summary["Anomaly_Count"] /
    pond_summary["Total_Records"] * 100
)

# Consider ponds with at least 10 observations
pond_summary = pond_summary[
    pond_summary["Total_Records"] >= 10
]

# Sort by anomaly count
pond_summary = pond_summary.sort_values(
    by="Anomaly_Count",
    ascending=False
)

print("POND-WISE ANOMALY ANALYSIS")

print("\nTOP 15 PONDS")
print(pond_summary.head(15).round(2).to_string())

print("\nOVERALL POND STATISTICS")
print("Total ponds:", df["pond_id"].nunique())
print("Ponds with at least 10 records:", len(pond_summary))

# Save results
pond_summary.to_csv("pond_anomaly_summary.csv")

print("\nSaved: pond_anomaly_summary.csv")