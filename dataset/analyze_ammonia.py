
import pandas as pd

df = pd.read_csv("aquaguard_working_dataset.csv")

ammonia_columns = [
    "Ammonia—TAN (NH3-N) (mg/L)",
    "Ammonia—TAN (NH3) (mg/L)",
    "Ammonia—NH3 (mg/L)"
]

print("AMMONIA DATA ANALYSIS")

for column in ammonia_columns:

    values = pd.to_numeric(df[column], errors="coerce")

    print("\n----------------------------")
    print("COLUMN:", column)
    print("Available values:", values.notna().sum())
    print("Missing values:", values.isna().sum())

    if values.notna().any():
        print("Minimum:", values.min())
        print("Maximum:", values.max())
        print("Average:", round(values.mean(), 3))

        print("\nMost common values:")
        print(values.value_counts().head(10))

# Check records where ammonia columns overlap
print("\nOVERLAPPING AMMONIA MEASUREMENTS")

for i in range(len(ammonia_columns)):
    for j in range(i + 1, len(ammonia_columns)):

        first = ammonia_columns[i]
        second = ammonia_columns[j]

        overlap = (
            df[first].notna() & df[second].notna()
        ).sum()

        print(f"{first} AND {second}: {overlap}")

# Check measurement dates
df["Date"] = pd.to_datetime(
    df["Date of data collection"],
    format="%m/%d/%Y",
    errors="coerce"
)

print("\nDATE RANGE FOR EACH AMMONIA COLUMN")

for column in ammonia_columns:
    available = df.loc[df[column].notna(), "Date"]

    if not available.empty:
        print(
            column,
            "| From:", available.min().date(),
            "| To:", available.max().date()
        )
