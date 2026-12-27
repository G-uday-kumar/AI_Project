import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("aquaguard_scored_results.csv")

normal = df[df["prediction"] == 1]["anomaly_score"]
anomaly = df[df["prediction"] == -1]["anomaly_score"]

plt.figure(figsize=(9, 5))

plt.hist(normal, bins=40, alpha=0.7, label="Normal")
plt.hist(anomaly, bins=40, alpha=0.7, label="Anomaly")

plt.axvline(
    0,
    linestyle="--",
    label="Zero score"
)

plt.title("AquaGuard AI - Anomaly Score Distribution")
plt.xlabel("Isolation Forest Anomaly Score")
plt.ylabel("Number of Records")

plt.legend()
plt.grid(alpha=0.3)
plt.tight_layout()

plt.savefig("anomaly_score_distribution.png", dpi=150)
plt.show()

print("Anomaly score graph saved successfully!")