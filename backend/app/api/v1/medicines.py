from fastapi import APIRouter, Depends, HTTPException, Query
from app.core.dependencies import get_current_user
from app.services.medicines_service import MedicinesService
from typing import Optional
import logging

router = APIRouter(prefix="/medicines", tags=["Medicines"])
logger = logging.getLogger(__name__)


def get_service():
    return MedicinesService()


@router.get("/autocomplete")
async def autocomplete(
    q: str = Query(..., min_length=2, description="Search prefix"),
    limit: int = Query(default=10, ge=1, le=50),
    current_user: dict = Depends(get_current_user),
    service: MedicinesService = Depends(get_service),
):
    """Autocomplete medicine names."""
    suggestions = service.autocomplete(query=q, limit=limit)
    return {"suggestions": suggestions}


@router.get("/search")
async def search_medicines(
    q: str = Query(default="", description="Search query"),
    category: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
    service: MedicinesService = Depends(get_service),
):
    """Search medicines by name, generic name, or brand."""
    return service.search(query=q, category=category, page=page, page_size=page_size)


@router.get("/{medicine_id}/alternatives")
async def get_alternatives(
    medicine_id: str,
    current_user: dict = Depends(get_current_user),
    service: MedicinesService = Depends(get_service),
):
    """Get alternative medicines for a given medicine."""
    alternatives = service.get_alternatives(medicine_id)
    return {"alternatives": alternatives, "total": len(alternatives)}


@router.get("/{medicine_id}")
async def get_medicine(
    medicine_id: str,
    current_user: dict = Depends(get_current_user),
    service: MedicinesService = Depends(get_service),
):
    """Get medicine details by ID."""
    medicine = service.get_by_id(medicine_id)
    if not medicine:
        raise HTTPException(status_code=404, detail="Medicine not found")
    return {"medicine": medicine}
