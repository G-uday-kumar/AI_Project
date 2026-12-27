
import pandas as pd

# Load original dataset
df = pd.read_csv("fwi_water_quality.csv")

# Preserve all records for now
cleaned_df = df.copy()

# Standardize column names by removing extra spaces
cleaned_df.columns = cleaned_df.columns.str.strip()

# Save a separate working copy
cleaned_df.to_csv(
    "aquaguard_working_dataset.csv",
    index=False
)

print("Working dataset created successfully!")
print("Original records:", len(df))
print("Working records:", len(cleaned_df))
print("Total columns:", len(cleaned_df.columns))
print("Missing Type records:", cleaned_df["Type"].isna().sum())
