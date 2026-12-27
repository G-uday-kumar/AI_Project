
import csv
import os

file_path = "fwi_water_quality.csv"

if not os.path.exists(file_path):
    print("ERROR: CSV file not found!")
    exit()

with open(file_path, "r", encoding="utf-8-sig", newline="") as file:
    reader = csv.DictReader(file)

    columns = reader.fieldnames
    total_rows = 0
    missing = {column: 0 for column in columns}

    print("\nDATASET COLUMNS:")
    for column in columns:
        print("-", column)

    for row in reader:
        total_rows += 1
        for column in columns:
            if not row[column] or not row[column].strip():
                missing[column] += 1

print("\nTOTAL ROWS:", total_rows)

print("\nMISSING VALUES:")
for column, count in missing.items():
    print(f"{column}: {count}")

print("\nFIRST 5 ROWS:")
with open(file_path, "r", encoding="utf-8-sig", newline="") as file:
    reader = csv.DictReader(file)
    for i, row in enumerate(reader):
        if i == 5:
            break
        print(row)
