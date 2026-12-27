
import os

# Limit numerical-library threads to avoid memory allocation issues
os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"
os.environ["NUMEXPR_NUM_THREADS"] = "1"

import csv
import joblib
import numpy as np

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)
from xgboost import XGBClassifier


# Project paths
ML_DIR = Path(__file__).resolve().parent
PROJECT_DIR = ML_DIR.parents[2]

DATA_PATH = PROJECT_DIR / "dataset" / "aquaguard_anomaly_results.csv"

FEATURES = ["DO (mg/L)", "pH", "Temp (in °C)"]

# Load dataset
X = []
y = []

with open(DATA_PATH, "r", encoding="utf-8-sig", newline="") as file:
    reader = csv.DictReader(file)

    for row in reader:
        try:
            values = [
                float(row["DO (mg/L)"]),
                float(row["pH"]),
                float(row["Temp (in °C)"])
            ]

            original_label = int(row["anomaly_prediction"])

            if original_label not in (-1, 1):
                continue

            # Original: 1 = Normal, -1 = Anomaly
            # Training: 0 = Normal, 1 = Anomaly
            target = 1 if original_label == -1 else 0

            if not np.all(np.isfinite(values)):
                continue

            X.append(values)
            y.append(target)

        except (ValueError, TypeError, KeyError):
            continue

X = np.asarray(X, dtype=np.float32)
y = np.asarray(y, dtype=np.int32)

print("Dataset loaded successfully")
print("Total records:", len(X))
print("Normal:", int(np.sum(y == 0)))
print("Anomaly:", int(np.sum(y == 1)))

# Split data
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

# Model 1: Random Forest
print("\nTraining Random Forest...")

rf_model = RandomForestClassifier(
    n_estimators=200,
    max_depth=12,
    random_state=42,
    n_jobs=1
)

rf_model.fit(X_train, y_train)

# Model 2: XGBoost
print("\nTraining XGBoost...")

xgb_model = XGBClassifier(
    n_estimators=200,
    max_depth=5,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    objective="binary:logistic",
    eval_metric="logloss",
    random_state=42,
    n_jobs=1,
    tree_method="hist"
)

xgb_model.fit(X_train, y_train)

# Evaluate both models
models = {
    "Random Forest": rf_model,
    "XGBoost": xgb_model
}

for name, model in models.items():

    predictions = model.predict(X_test)

    print("\n" + "=" * 50)
    print(name)

    print(
        "Accuracy:",
        round(accuracy_score(y_test, predictions) * 100, 2),
        "%"
    )

    print("\nClassification Report:")
    print(
        classification_report(
            y_test,
            predictions,
            labels=[0, 1],
            target_names=["Normal", "Anomaly"],
            zero_division=0
        )
    )

    print("Confusion Matrix:")
    print(confusion_matrix(y_test, predictions))

    # Save model
    artifact = {
        "model": model,
        "features": ["do", "ph", "temperature"],
        "classes": {
            0: "Normal",
            1: "Anomaly"
        },
        "training_target": "Isolation Forest-derived labels",
        "target_note": (
            "Surrogate model; predictions reproduce "
            "the existing Isolation Forest labels."
        )
    }

    filename = (
        "random_forest_model.joblib"
        if name == "Random Forest"
        else "xgboost_model.joblib"
    )

    joblib.dump(artifact, ML_DIR / filename)

    print("Saved:", filename)

print("\nBoth models trained successfully!")
