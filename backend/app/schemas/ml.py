from pydantic import BaseModel, Field


class MLPredictionRequest(BaseModel):
    do: float = Field(..., description="Dissolved oxygen (mg/L)")
    ph: float = Field(..., description="Water pH")
    temperature: float = Field(..., description="Water temperature in Celsius")


class MLPredictionResponse(BaseModel):
    prediction: str
    anomaly_score: float