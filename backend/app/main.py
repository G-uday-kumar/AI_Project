
from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.models import Pond, WaterQuality
from app.api.pond import router as pond_router
from app.api.water_quality import router as water_quality_router
# create DB table
Base.metadata.create_all(bind=engine)
from app.api import ml

app = FastAPI(
    title="AquaGuard AI",
    description="Low-Cost Intelligent Water Quality Monitoring and Decision Support System",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Register API routes
app.include_router(pond_router)
app.include_router(water_quality_router)
app.include_router(ml.router)

@app.get("/")
def home():
    return {
        "project": "AquaGuard AI",
        "message": "Backend is running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "AquaGuard AI"
    }
