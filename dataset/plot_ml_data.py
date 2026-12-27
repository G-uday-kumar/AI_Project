import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("aquaguard_core_ml_dataset.csv")

features = [
    "DO (mg/L)",
    "pH",
    "Temp (in °C)"
]

for i, column in enumerate(features, start=1):

    plt.figure(figsize=(8, 5))

    plt.hist(df[column], bins=40, edgecolor="black")

    plt.title(f"Distribution of {column}")
    plt.xlabel(column)
    plt.ylabel("Number of Records")

    plt.grid(axis="y", alpha=0.3)
    plt.tight_layout()

    filename = f"distribution_{i}.png"

    plt.savefig(filename, dpi=150)

    plt.close()

    print("Saved:", filename)

print("\nAll 3 distribution graphs generated successfully!")