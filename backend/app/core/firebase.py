import firebase_admin
from firebase_admin import credentials, firestore, storage, auth
from app.core.config import settings
import os
import json
import logging

logger = logging.getLogger(__name__)

_firebase_app = None
_db = None
_bucket = None


def initialize_firebase():
    """Initialize Firebase Admin SDK."""
    global _firebase_app, _db, _bucket

    if _firebase_app is not None:
        return

    try:
        key_path = settings.FIREBASE_SERVICE_ACCOUNT_KEY

        if os.path.exists(key_path):
            cred = credentials.Certificate(key_path)
        elif os.environ.get("FIREBASE_SERVICE_ACCOUNT_JSON"):
            service_account_info = json.loads(
                os.environ["FIREBASE_SERVICE_ACCOUNT_JSON"]
            )
            cred = credentials.Certificate(service_account_info)
        else:
            logger.warning(
                "Firebase service account key not found. Using application default credentials."
            )
            cred = credentials.ApplicationDefault()

        _firebase_app = firebase_admin.initialize_app(
            cred,
            {
                "storageBucket": settings.FIREBASE_STORAGE_BUCKET,
            },
        )

        _db = firestore.client()

        if settings.FIREBASE_STORAGE_BUCKET:
            _bucket = storage.bucket()

        logger.info("Firebase initialized successfully.")

    except Exception as e:
        logger.error(f"Firebase initialization error: {e}")
        raise


def get_db() -> firestore.client:
    """Get Firestore client."""
    if _db is None:
        initialize_firebase()
    return _db


def get_bucket():
    """Get Firebase Storage bucket."""
    if _bucket is None:
        initialize_firebase()
    return _bucket


def get_auth():
    """Get Firebase Auth client."""
    return auth
