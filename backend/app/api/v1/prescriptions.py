from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, BackgroundTasks
from app.core.dependencies import get_current_user
from app.services.prescription_service import PrescriptionService
import logging

router = APIRouter(prefix="/prescriptions", tags=["Prescriptions"])
logger = logging.getLogger(__name__)


def get_service():
    return PrescriptionService()


@router.post("/upload")
async def upload_prescription(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    service: PrescriptionService = Depends(get_service),
):
    """Upload a prescription image. Triggers OCR processing in background."""
    if not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400, detail="File must be an image (JPEG, PNG, etc.)"
        )

    content = await file.read()
    if len(content) > 10 * 1024 * 1024:  # 10MB limit
        raise HTTPException(status_code=400, detail="File size must be under 10MB")

    try:
        result = service.upload_image(
            user_id=current_user["uid"],
            file_content=content,
            filename=file.filename or "prescription.jpg",
        )

        # Trigger OCR in background
        background_tasks.add_task(
            service.perform_ocr,
            prescription_id=result["prescriptionId"],
            image_url=result["imageUrl"],
        )

        return {
            "success": True,
            "prescriptionId": result["prescriptionId"],
            "imageUrl": result["imageUrl"],
            "message": "Prescription uploaded. OCR processing started.",
        }
    except Exception as e:
        logger.error(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/ocr/{prescription_id}")
async def run_ocr(
    prescription_id: str,
    current_user: dict = Depends(get_current_user),
    service: PrescriptionService = Depends(get_service),
):
    """Manually trigger OCR for a prescription (re-process)."""
    from app.core.firebase import get_db
    db = get_db()
    doc = db.collection("prescriptions").document(prescription_id).get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Prescription not found")

    data = doc.to_dict()
    if data.get("userId") != current_user["uid"]:
        raise HTTPException(status_code=403, detail="Access denied")

    try:
        result = service.perform_ocr(
            prescription_id=prescription_id,
            image_url=data["imageUrl"],
        )
        return {"success": True, "ocrResult": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/ocr/{prescription_id}")
async def get_ocr_result(
    prescription_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Get OCR result for a prescription."""
    from app.core.firebase import get_db
    db = get_db()

    docs = (
        db.collection("ocr_results")
        .where("prescriptionId", "==", prescription_id)
        .limit(1)
        .stream()
    )

    for doc in docs:
        data = doc.to_dict()
        data["id"] = doc.id
        return {"ocrResult": data}

    raise HTTPException(status_code=404, detail="OCR result not found")


@router.post("/qr/{prescription_id}")
async def generate_qr(
    prescription_id: str,
    current_user: dict = Depends(get_current_user),
    service: PrescriptionService = Depends(get_service),
):
    """Generate QR code for a prescription."""
    try:
        result = service.generate_qr(prescription_id)
        return {"success": True, "qrUrl": result["qrUrl"], "data": result["data"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history")
async def get_prescription_history(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
    service: PrescriptionService = Depends(get_service),
):
    """Get prescription history for current user."""
    return service.get_history(
        user_id=current_user["uid"], page=page, page_size=page_size
    )


@router.get("/{prescription_id}")
async def get_prescription(
    prescription_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Get a single prescription by ID."""
    from app.core.firebase import get_db
    db = get_db()
    doc = db.collection("prescriptions").document(prescription_id).get()

    if not doc.exists:
        raise HTTPException(status_code=404, detail="Prescription not found")

    data = doc.to_dict()
    data["id"] = doc.id

    if data.get("userId") != current_user["uid"] and current_user.get("role") not in ["doctor", "admin"]:
        raise HTTPException(status_code=403, detail="Access denied")

    return {"prescription": data}
