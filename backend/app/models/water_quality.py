
from sqlalchemy import Column, Integer, Float, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database import Base


class WaterQuality(Base):
    __tablename__ = "water_quality"

    id = Column(Integer, primary_key=True, index=True)
    pond_id = Column(Integer, ForeignKey("ponds.id"), nullable=False)
    temperature = Column(Float, nullable=True)
    ph = Column(Float, nullable=True)
    dissolved_oxygen = Column(Float, nullable=True)
    ammonia = Column(Float, nullable=True)
    turbidity = Column(Float, nullable=True)
    recorded_at = Column(DateTime, server_default=func.now())
