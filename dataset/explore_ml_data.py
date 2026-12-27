import pandas as pd

df = pd.read_csv("aquaguard_core_ml_dataset.csv")

features = [
    "DO (mg/L)",
    "pH",
    "Temp (in °C)"
]

print("AQUAGUARD ML DATA EXPLORATION")

print("\nSTATISTICAL SUMMARY")
print(df[features].describe())

print("\nPERCENTILES")
print(df[features].quantile([0.01, 0.25, 0.50, 0.75, 0.99]))

print("\nPOSSIBLE OUTLIERS USING IQR")

for column in features:
    Q1 = df[column].quantile(0.25)
    Q3 = df[column].quantile(0.75)

    IQR = Q3 - Q1

    lower = Q1 - 1.5 * IQR
    upper = Q3 + 1.5 * IQR

    outliers = df[
        (df[column] < lower) |
        (df[column] > upper)
    ]

    print(f"\n{column}")
    print("Lower boundary:", round(lower, 2))
    print("Upper boundary:", round(upper, 2))
    print("Potential outliers:", len(outliers))