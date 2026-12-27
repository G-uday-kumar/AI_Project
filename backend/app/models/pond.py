from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from app.database import Base


class Pond(Base):
    __tablename__ = "ponds"

    id = Column(Integer, primary_key=True, index=True)
    pond_name = Column(String(100), nullable=False)
    location = Column(String(150), nullable=True)
    area = Column(Float, nullable=True)
    fish_species = Column(String(100), nullable=True)
    created_at = Column(DateTime, server_default=func.now())