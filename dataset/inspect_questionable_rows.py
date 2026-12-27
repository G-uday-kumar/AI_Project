
import csv

file_path = "fwi_water_quality.csv"

target_ponds = {
    "ara2_5a3d15dd",
    "ara2_407f70f7",
    "ara2_f1a474ab",
    "ara2_17b9d7b4"
}

with open(file_path, "r", encoding="utf-8-sig", newline="") as file:
    rows = csv.DictReader(file)

    for row in rows:
        if row["pond_id"] in target_ponds:
            if (
                row["Date of data collection"] in
                ["07/06/2021", "06/19/2021", "07/14/2021"]
            ):
                print("\n-----------------------------")
                print("POND:", row["pond_id"])

                for column, value in row.items():
                    if value.strip():
                        print(f"{column}: {value}")
