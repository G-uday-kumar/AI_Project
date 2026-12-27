import pandas as pd

# Load the working dataset
df = pd.read_csv("aquaguard_working_dataset.csv")

# Columns required for the first ML experiment
selected_columns = [
    "pond_id",
    "region",
    "Date of data collection",
    "Type",
    "DO (mg/L)",
    "pH",
    "Temp (in °C)"
]

# Select required columns
ml_df = df[selected_columns].copy()

# Convert core measurements to numeric values
features = ["DO (mg/L)", "pH", "Temp (in °C)"]

for column in features:
    ml_df[column] = pd.to_numeric(
        ml_df[column], errors="coerce"
    )

# Keep only records with all three measurements
ml_df = ml_df.dropna(subset=features)

# Save the ML dataset
ml_df.to_csv("aquaguard_core_ml_dataset.csv", index=False)

print("CORE ML DATASET CREATED")
print("Total records:", len(ml_df))
print("Total features:", len(features))

print("\nMissing values:")
print(ml_df[features].isna().sum())

print("\nRegion distribution:")
print(ml_df["region"].value_counts())

print("\nSaved as: aquaguard_core_ml_dataset.csv")