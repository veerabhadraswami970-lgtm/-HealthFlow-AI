from fastapi import APIRouter, Depends, HTTPException, Query
from app.core.dependencies import get_current_user
from app.services.schemes_service import SchemesService
from app.models.models import EligibilityCheckRequest
from typing import Optional
import logging

router = APIRouter(prefix="/schemes", tags=["Government Schemes"])
logger = logging.getLogger(__name__)


def get_service():
    return SchemesService()


@router.get("/search")
async def search_schemes(
    q: str = Query(default="", description="Search query"),
    category: Optional[str] = Query(default=None),
    state: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
    service: SchemesService = Depends(get_service),
):
    """Search government health schemes."""
    return service.search_schemes(
        query=q, category=category, state=state, page=page, page_size=page_size
    )


@router.get("/recommendations")
async def get_recommendations(
    limit: int = Query(default=5, ge=1, le=20),
    current_user: dict = Depends(get_current_user),
    service: SchemesService = Depends(get_service),
):
    """Get personalized scheme recommendations."""
    schemes = service.get_recommendations(user_profile=current_user, limit=limit)
    return {"schemes": schemes, "total": len(schemes)}


@router.post("/eligibility")
async def check_eligibility(
    request: EligibilityCheckRequest,
    current_user: dict = Depends(get_current_user),
    service: SchemesService = Depends(get_service),
):
    """Check eligibility for government health schemes."""
    results = service.check_eligibility(request)
    eligible = [r for r in results if r["isEligible"]]
    return {
        "results": results,
        "eligibleCount": len(eligible),
        "totalSchemes": len(results),
    }


@router.get("/{scheme_id}")
async def get_scheme(
    scheme_id: str,
    current_user: dict = Depends(get_current_user),
    service: SchemesService = Depends(get_service),
):
    """Get a specific government scheme by ID."""
    scheme = service.get_scheme_by_id(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
    return {"scheme": scheme}
