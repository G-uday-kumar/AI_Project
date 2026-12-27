
import csv
from collections import Counter

file_path = "fwi_water_quality.csv"

with open(file_path, "r", encoding="utf-8-sig", newline="") as file:
    rows = list(csv.DictReader(file))

print("TOTAL RECORDS:", len(rows))

# 1. Region distribution
print("\n1. REGION DISTRIBUTION")
print(Counter(row["region"] for row in rows))

# 2. Unique ponds
print("\n2. UNIQUE PONDS")
print(len(set(row["pond_id"] for row in rows)))

# 3. Measurement type
print("\n3. MEASUREMENT TYPE")
print(Counter(row["Type"] for row in rows))

# 4. Duplicate measurement checks
keys = [
    (row["pond_id"], row["Date of data collection"],
     row["Time of data collection"])
    for row in rows
]

print("\n4. DUPLICATE POND-DATE-TIME RECORDS")
print(len(keys) - len(set(keys)))

# 5. Numeric measurement ranges
columns = [
    "DO (mg/L)",
    "pH",
    "Temp (in °C)",
    "Turbidity (in cm)",
    "Ammonia—TAN (NH3-N) (mg/L)",
    "Ammonia—TAN (NH3) (mg/L)",
    "Ammonia—NH3 (mg/L)"
]

print("\n5. MEASUREMENT RANGES")

for column in columns:
    values = []

    for row in rows:
        value = row[column].strip()

        if value:
            try:
                values.append(float(value))
            except ValueError:
                pass

    if values:
        print(
            f"{column}: "
            f"Count={len(values)}, "
            f"Min={min(values)}, "
            f"Max={max(values)}"
        )
    else:
        print(f"{column}: No numeric values")

# 6. Date range as stored in the CSV
dates = [row["Date of data collection"] for row in rows]

print("\n6. DATE VALUES")
print("First date:", dates[0])
print("Last date:", dates[-1])
print("Distinct date strings:", len(set(dates)))
