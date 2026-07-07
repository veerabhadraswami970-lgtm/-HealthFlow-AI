from fastapi import APIRouter, Depends, HTTPException
from firebase_admin import auth
from app.core.firebase import get_db
from app.core.dependencies import get_current_user
from app.models.models import UserProfile, UserUpdateRequest
from datetime import datetime
import logging

router = APIRouter(prefix="/auth", tags=["Authentication"])
logger = logging.getLogger(__name__)


@router.post("/verify")
async def verify_token(current_user: dict = Depends(get_current_user)):
    """Verify a Firebase ID token and return user profile."""
    return {"user": current_user, "authenticated": True}


@router.post("/profile")
async def create_or_update_profile(
    update: UserUpdateRequest,
    current_user: dict = Depends(get_current_user),
):
    """Create or update user profile in Firestore."""
    db = get_db()
    uid = current_user["uid"]

    update_data = {k: v for k, v in update.dict().items() if v is not None}
    update_data["updatedAt"] = datetime.utcnow()

    db.collection("users").document(uid).set(update_data, merge=True)

    updated_doc = db.collection("users").document(uid).get()
    return {"user": {**updated_doc.to_dict(), "id": uid}}


@router.get("/profile")
async def get_profile(current_user: dict = Depends(get_current_user)):
    """Get current user profile."""
    return {"user": current_user}


@router.get("/notifications")
async def get_notifications(
    current_user: dict = Depends(get_current_user),
    limit: int = 20,
    unread_only: bool = False,
):
    """Get user notifications."""
    db = get_db()
    uid = current_user["uid"]

    ref = db.collection("notifications").where("userId", "==", uid)
    if unread_only:
        ref = ref.where("isRead", "==", False)

    docs = ref.order_by("createdAt", direction="DESCENDING").limit(limit).stream()
    notifications = []
    for doc in docs:
        data = doc.to_dict()
        data["id"] = doc.id
        notifications.append(data)

    return {"notifications": notifications, "total": len(notifications)}


@router.patch("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
):
    """Mark a notification as read."""
    db = get_db()
    db.collection("notifications").document(notification_id).update({"isRead": True})
    return {"success": True}
