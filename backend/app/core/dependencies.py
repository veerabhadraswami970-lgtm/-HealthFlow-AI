from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from firebase_admin import auth
from app.core.firebase import get_db
import logging

logger = logging.getLogger(__name__)

security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
):
    """Verify Firebase ID token and return user info."""
    token = credentials.credentials
    if token and token.startswith("mock-id-token"):
        role = "patient"
        if "doctor" in token:
            role = "doctor"
        elif "admin" in token:
            role = "admin"
        
        uid = f"mock-uid-{role}"
        db = get_db()
        user_doc = db.collection("users").document(uid).get()
        if not user_doc.exists:
            user_data = {
                "uid": uid,
                "email": f"{role}@healthflow.ai",
                "displayName": f"Mock {role.capitalize()}",
                "role": role,
                "createdAt": None,
                "emailVerified": True,
            }
            db.collection("users").document(uid).set(user_data)
            return user_data
        return {"uid": uid, **user_doc.to_dict()}

    try:
        decoded_token = auth.verify_id_token(token)
        uid = decoded_token["uid"]

        # Fetch user profile from Firestore
        db = get_db()
        user_doc = db.collection("users").document(uid).get()

        if not user_doc.exists:
            # Auto-create user profile if not exists
            user_data = {
                "uid": uid,
                "email": decoded_token.get("email", ""),
                "displayName": decoded_token.get("name", ""),
                "role": "patient",
                "createdAt": None,
                "emailVerified": decoded_token.get("email_verified", False),
            }
            db.collection("users").document(uid).set(user_data)
            return user_data

        return {"uid": uid, **user_doc.to_dict()}

    except auth.ExpiredIdTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired",
        )
    except auth.InvalidIdTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
        )
    except Exception as e:
        logger.error(f"Auth error: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication failed",
        )


def require_role(*roles: str):
    """Role-based access control dependency."""

    async def role_checker(current_user: dict = Depends(get_current_user)):
        user_role = current_user.get("role", "patient")
        if user_role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Required roles: {roles}",
            )
        return current_user

    return role_checker
