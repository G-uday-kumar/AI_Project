
from pydantic import BaseModel, ConfigDict
from typing import Optional


class PondCreate(BaseModel):
    pond_name: str
    location: Optional[str] = None
    area: Optional[float] = None
    fish_species: Optional[str] = None

class PondResponse(BaseModel):
    id: int
    pond_name: str
    location: Optional[str] = None
    area: Optional[float] = None
    fish_species: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class PondUpdate(BaseModel):
    pond_name: Optional[str] = None
    location: Optional[str] = None
    area: Optional[float] = None
    fish_species: Optional[str] = None