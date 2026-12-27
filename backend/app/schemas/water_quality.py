from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class WaterQualityCreate(BaseModel):
    pond_id: int
    temperature: Optional[float] = None
    ph: Optional[float] = None
    dissolved_oxygen: Optional[float] = None
    ammonia: Optional[float] = None
    turbidity: Optional[float] = None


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