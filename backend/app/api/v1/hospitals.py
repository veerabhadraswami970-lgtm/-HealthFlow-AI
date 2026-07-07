from fastapi import APIRouter, Depends, HTTPException, Query
from app.core.dependencies import get_current_user
from app.services.hospitals_service import HospitalsService
from typing import Optional
import logging

router = APIRouter(prefix="/hospitals", tags=["Hospitals & Blood Banks"])
logger = logging.getLogger(__name__)


def get_service():
    return HospitalsService()


@router.get("/nearby")
async def get_nearby_hospitals(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
    radius: float = Query(default=20.0, description="Radius in km"),
    specialty: Optional[str] = Query(default=None),
    emergency_only: bool = Query(default=False),
    limit: int = Query(default=20, ge=1, le=50),
    current_user: dict = Depends(get_current_user),
    service: HospitalsService = Depends(get_service),
):
    """Find hospitals near given coordinates."""
    hospitals = service.get_nearby_hospitals(
        lat=lat,
        lon=lon,
        radius_km=radius,
        specialty=specialty,
        emergency_only=emergency_only,
        limit=limit,
    )
    return {"hospitals": hospitals, "total": len(hospitals)}


@router.get("/search")
async def search_hospitals(
    q: str = Query(default=""),
    city: Optional[str] = Query(default=None),
    state: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
    service: HospitalsService = Depends(get_service),
):
    """Search hospitals by name, city, state."""
    return service.search_hospitals(
        query=q, city=city, state=state, page=page, page_size=page_size
    )


@router.get("/{hospital_id}")
async def get_hospital(
    hospital_id: str,
    current_user: dict = Depends(get_current_user),
    service: HospitalsService = Depends(get_service),
):
    """Get hospital details by ID."""
    hospital = service.get_hospital_by_id(hospital_id)
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    return {"hospital": hospital}


# ── Blood Banks ─────────────────────────────────────────────────
blood_router = APIRouter(prefix="/bloodbanks", tags=["Blood Banks"])


def get_hospital_service():
    return HospitalsService()


@blood_router.get("/nearby")
async def get_nearby_blood_banks(
    lat: float = Query(...),
    lon: float = Query(...),
    radius: float = Query(default=30.0),
    blood_type: Optional[str] = Query(default=None, description="e.g. A+, O-, B+"),
    limit: int = Query(default=20, ge=1, le=50),
    current_user: dict = Depends(get_current_user),
    service: HospitalsService = Depends(get_hospital_service),
):
    """Find blood banks near given coordinates, optionally filtered by blood type availability."""
    blood_banks = service.get_nearby_blood_banks(
        lat=lat, lon=lon, blood_type=blood_type, radius_km=radius, limit=limit
    )
    return {"bloodBanks": blood_banks, "total": len(blood_banks)}


@blood_router.get("/{blood_bank_id}/inventory")
async def get_blood_inventory(
    blood_bank_id: str,
    current_user: dict = Depends(get_current_user),
    service: HospitalsService = Depends(get_hospital_service),
):
    """Get blood inventory for a specific blood bank."""
    inventory = service.get_blood_inventory(blood_bank_id)
    return {"bloodBankId": blood_bank_id, "inventory": inventory}
