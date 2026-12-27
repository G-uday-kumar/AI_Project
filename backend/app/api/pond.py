
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.models.water_quality import WaterQuality
from sqlalchemy import desc
from app.ml.prediction_service import predict_anomaly


from app.database import get_db
from app.models.pond import Pond
from app.schemas.pond import PondCreate, PondResponse, PondUpdate

router = APIRouter(
    prefix="/ponds",
    tags=["Pond Management"]
)


# Add a new pond
@router.post("/", response_model=PondResponse)
def create_pond(pond: PondCreate, db: Session = Depends(get_db)):
    new_pond = Pond(**pond.model_dump())

    db.add(new_pond)
    db.commit()
    db.refresh(new_pond)

    return new_pond


# Get all ponds
@router.get("/", response_model=list[PondResponse])
def get_all_ponds(db: Session = Depends(get_db)):
    return db.query(Pond).all()


# Get pond by ID
@router.get("/{pond_id}", response_model=PondResponse)
def get_pond(pond_id: int, db: Session = Depends(get_db)):
    pond = db.query(Pond).filter(Pond.id == pond_id).first()

    if pond is None:
        raise HTTPException(
            status_code=404,
            detail="Pond not found"
        )

    return pond

# Delete pond
@router.delete("/{pond_id}")
def delete_pond(pond_id: int, db: Session = Depends(get_db)):

    pond = db.query(Pond).filter(Pond.id == pond_id).first()

    if pond is None:
        raise HTTPException(
            status_code=404,
            detail="Pond not found"
        )

    # Protect existing water quality records
    existing_readings = (
        db.query(WaterQuality)
        .filter(WaterQuality.pond_id == pond_id)
        .first()
    )

    if existing_readings:
        raise HTTPException(
            status_code=409,
            detail="Cannot delete pond because water quality records exist"
        )

    db.delete(pond)
    db.commit()

    return {"message": "Pond deleted successfully"}
@router.patch("/{pond_id}", response_model=PondResponse)
def update_pond(pond_id: int, pond_data: PondUpdate, db: Session = Depends(get_db)):

    pond = db.query(Pond).filter(Pond.id == pond_id).first()

    if not pond:
        raise HTTPException(status_code=404, detail="Pond not found")

    update_data = pond_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(pond, key, value)

    db.commit()
    db.refresh(pond)

    return pond



@router.get("/{pond_id}/dashboard")
def get_pond_dashboard(pond_id: int, db: Session = Depends(get_db)):

    pond = db.query(Pond).filter(Pond.id == pond_id).first()

    if pond is None:
        raise HTTPException(status_code=404, detail="Pond not found")

    latest_reading = (
        db.query(WaterQuality)
        .filter(WaterQuality.pond_id == pond_id)
        .order_by(desc(WaterQuality.recorded_at))
        .first()
    )

    if latest_reading is None:
        return {
            "pond": {
                "id": pond.id,
                "pond_name": pond.pond_name,
                "location": pond.location,
                "area": pond.area,
                "fish_species": pond.fish_species
            },
            "latest_reading": None,
            "analysis": None,
            "ai_prediction": None,
            "message": "No water quality readings available"
        }

    from app.services.water_quality_service import analyze_water_quality

    analysis = analyze_water_quality(latest_reading)

    # AI anomaly prediction
    ai_prediction = None

    if (
        latest_reading.dissolved_oxygen is not None
        and latest_reading.ph is not None
        and latest_reading.temperature is not None
    ):
        ai_prediction = predict_anomaly(
            do=latest_reading.dissolved_oxygen,
            ph=latest_reading.ph,
            temperature=latest_reading.temperature
        )
    else:
        ai_prediction = {
            "status": "Not Available",
            "message": "Required readings (DO, pH, temperature) are missing"
        }

    return {
        "pond": {
            "id": pond.id,
            "pond_name": pond.pond_name,
            "location": pond.location,
            "area": pond.area,
            "fish_species": pond.fish_species
        },
        "latest_reading": {
            "temperature": latest_reading.temperature,
            "ph": latest_reading.ph,
            "dissolved_oxygen": latest_reading.dissolved_oxygen,
            "ammonia": latest_reading.ammonia,
            "turbidity": latest_reading.turbidity,
            "recorded_at": latest_reading.recorded_at
        },
        "analysis": analysis,
        "ai_prediction": ai_prediction
    }
