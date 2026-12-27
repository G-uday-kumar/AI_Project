
import pandas as pd

df = pd.read_csv("aquaguard_working_dataset.csv")

tan = "Ammonia—TAN (NH3) (mg/L)"
nh3 = "Ammonia—NH3 (mg/L)"

# Select records where both measurements exist
data = df[[tan, nh3, "pH", "Temp (in °C)"]].copy()

for column in [tan, nh3, "pH", "Temp (in °C)"]:
    data[column] = pd.to_numeric(data[column], errors="coerce")

data = data.dropna(subset=[tan, nh3])

print("RECORDS WITH BOTH AMMONIA VALUES:", len(data))

print("\nFIRST 10 RECORDS:")
print(data.head(10).to_string(index=False))

print("\nCORRELATION:")
print(data[[tan, nh3]].corr())

print("\nNH3 / TAN RATIO (where TAN > 0):")
valid = data[data[tan] > 0].copy()
valid["Ratio"] = valid[nh3] / valid[tan]

print(valid["Ratio"].describe())

print("\nCHECK RELATION WITH pH AND TEMPERATURE:")
print(data.corr(numeric_only=True))
