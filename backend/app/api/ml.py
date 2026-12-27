
from fastapi import APIRouter
from app.schemas.ml import (
    MLPredictionRequest,
    MLPredictionResponse
)
from app.ml.prediction_service import predict_anomaly
from app.ml.ensemble_prediction_service import predict_with_models

router = APIRouter(
    prefix="/ml",
    tags=["Machine Learning"]
)


# Existing Isolation Forest endpoint - preserved
@router.post(
    "/predict",
    response_model=MLPredictionResponse
)
def predict_water_quality(data: MLPredictionRequest):

    result = predict_anomaly(
        do=data.do,
        ph=data.ph,
        temperature=data.temperature
    )

    return result


# New Random Forest + XGBoost endpoint
@router.post("/predict-advanced")
def predict_advanced_water_quality(data: MLPredictionRequest):

    result = predict_with_models(
        do=data.do,
        ph=data.ph,
        temperature=data.temperature
    )

    return result
