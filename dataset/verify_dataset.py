
import csv
from datetime import datetime
from collections import defaultdict

file_path = "fwi_water_quality.csv"

with open(file_path, "r", encoding="utf-8-sig", newline="") as file:
    rows = list(csv.DictReader(file))

# 1. Check retracted Nellore measurements
retracted = []

for row in rows:
    if row["region"] == "Nellore":
        date = datetime.strptime(
            row["Date of data collection"], "%m/%d/%Y"
        ).date()

        if date >= datetime(2024, 11, 1).date():
            retracted.append(row)

print("1. RETRACTED RECORD CHECK")
print("Nellore records on/after 1 Nov 2024:", len(retracted))

# 2. Display duplicate pond/date/time records
groups = defaultdict(list)

for row in rows:
    key = (
        row["pond_id"],
        row["Date of data collection"],
        row["Time of data collection"]
    )
    groups[key].append(row)

print("\n2. DUPLICATE RECORD DETAILS")

duplicate_count = 0

for key, records in groups.items():
    if len(records) > 1:
        duplicate_count += len(records) - 1
        print("\nDuplicate key:", key)

        for record in records:
            print({
                "DO": record["DO (mg/L)"],
                "pH": record["pH"],
                "Temperature": record["Temp (in °C)"],
                "Type": record["Type"]
            })

print("\nTotal duplicate entries:", duplicate_count)

# 3. Check missing measurement type
print("\n3. MISSING MEASUREMENT TYPE")

for row in rows:
    if not row["Type"].strip():
        print(row["pond_id"], row["Date of data collection"],
              row["Time of data collection"])
