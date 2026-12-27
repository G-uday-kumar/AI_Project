from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.water_quality import WaterQuality
from app.models.pond import Pond
from app.schemas.water_quality import WaterQualityCreate, WaterQualityResponse
from app.services.water_quality_service import analyze_water_quality

router = APIRouter(
    prefix="/water-quality",
    tags=["Water Quality Management"]
)


@router.post("/", response_model=WaterQualityResponse)
def create_water_quality(
    data: WaterQualityCreate,
    db: Session = Depends(get_db)
):
    pond = db.query(Pond).filter(Pond.id == data.pond_id).first()

    if pond is None:
        raise HTTPException(status_code=404, detail="Pond not found")

    new_record = WaterQuality(**data.model_dump())

    db.add(new_record)
    db.commit()
    db.refresh(new_record)

    return new_record


@router.get("/", response_model=list[WaterQualityResponse])
def get_all_readings(db: Session = Depends(get_db)):
    return db.query(WaterQuality).all()


@router.get("/{reading_id}", response_model=WaterQualityResponse)
def get_reading(reading_id: int, db: Session = Depends(get_db)):
    reading = db.query(WaterQuality).filter(
        WaterQuality.id == reading_id
    ).first()

    if reading is None:
        raise HTTPException(status_code=404, detail="Reading not found")

    return reading

@router.get("/{reading_id}/analysis")
def analyze_reading(reading_id: int, db: Session = Depends(get_db)):

    reading = db.query(WaterQuality).filter(
        WaterQuality.id == reading_id
    ).first()

    if reading is None:
        raise HTTPException(status_code=404, detail="Reading not found")

    result = analyze_water_quality(reading)

    return {
        "reading_id": reading.id,
        "pond_id": reading.pond_id,
        "analysis": result
    }