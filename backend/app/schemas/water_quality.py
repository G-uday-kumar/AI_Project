
from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime


class WaterQualityCreate(BaseModel):
    pond_id: int = Field(gt=0)

    temperature: Optional[float] = Field(
        default=None, ge=-5, le=60, allow_inf_nan=False
    )

    ph: Optional[float] = Field(
        default=None, ge=0, le=14, allow_inf_nan=False
    )

    dissolved_oxygen: Optional[float] = Field(
        default=None, ge=0, le=30, allow_inf_nan=False
    )

    ammonia: Optional[float] = Field(
        default=None, ge=0, allow_inf_nan=False
    )

    turbidity: Optional[float] = Field(
        default=None, ge=0, allow_inf_nan=False
    )


class WaterQualityResponse(BaseModel):
    id: int
    pond_id: int
    temperature: Optional[float] = None
    ph: Optional[float] = None
    dissolved_oxygen: Optional[float] = None
    ammonia: Optional[float] = None
    turbidity: Optional[float] = None
    recorded_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
