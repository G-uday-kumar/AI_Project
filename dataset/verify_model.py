import pandas as pd

df = pd.read_csv("aquaguard_scored_results.csv")

# Check predictions against scores
df["verified_prediction"] = df["anomaly_score"].apply(
    lambda score: -1 if score < 0 else 1
)

# Compare original and verified predictions
mismatches = (
    df["prediction"] != df["verified_prediction"]
).sum()

print("MODEL DECISION VERIFICATION")

print("Total records:", len(df))
print("Prediction mismatches:", mismatches)

print("\nVerified classification:")
print(
    df["verified_prediction"]
    .map({1: "Normal", -1: "Anomaly"})
    .value_counts()
)

print("\nVerification completed!")