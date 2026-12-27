
import pandas as pd

df = pd.read_csv("aquaguard_working_dataset.csv")

core = [
    "DO (mg/L)",
    "pH",
    "Temp (in °C)"
]

optional = [
    "Turbidity (in cm)",
    "Ammonia—TAN (NH3-N) (mg/L)"
]

# Convert measurement columns to numeric
for column in core + optional:
    df[column] = pd.to_numeric(df[column], errors="coerce")

print("AQUAGUARD ML DATA READINESS")
print("\nTotal records:", len(df))

print("\nCORE PARAMETER AVAILABILITY")

for column in core:
    print(column, ":", df[column].notna().sum())

# Records with all three core measurements
core_data = df.dropna(subset=core)

print("\nRecords with all 3 core parameters:",
      len(core_data))

# Check how many also have turbidity
with_turbidity = core_data.dropna(
    subset=["Turbidity (in cm)"]
)

print("Core parameters + turbidity:",
      len(with_turbidity))

# Check how many also have older TAN
with_ammonia = core_data.dropna(
    subset=["Ammonia—TAN (NH3-N) (mg/L)"]
)

print("Core parameters + older TAN:",
      len(with_ammonia))

# Check region distribution in core dataset
print("\nREGION DISTRIBUTION")
print(core_data["region"].value_counts())

print("\nMISSING CORE RECORDS:",
      len(df) - len(core_data))
