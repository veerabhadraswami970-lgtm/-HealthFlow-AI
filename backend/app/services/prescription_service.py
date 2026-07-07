import os
import base64
import json
import qrcode
import io
from datetime import datetime
from typing import Optional, List
from openai import OpenAI
from google.cloud import vision
from app.core.firebase import get_db, get_bucket
from app.core.config import settings
from app.models.models import Medicine, PrescriptionStatus
import logging

logger = logging.getLogger(__name__)


class PrescriptionService:

    def __init__(self):
        self.db = get_db()
        self.openai_client = OpenAI(api_key=settings.OPENAI_API_KEY) if settings.OPENAI_API_KEY else None

    def upload_image(self, user_id: str, file_content: bytes, filename: str) -> dict:
        """Upload prescription image to Firebase Storage."""
        bucket = get_bucket()
        if not bucket:
            raise Exception("Firebase Storage not configured")

        blob_path = f"prescriptions/{user_id}/{datetime.utcnow().isoformat()}_{filename}"
        blob = bucket.blob(blob_path)
        blob.upload_from_string(file_content, content_type="image/jpeg")
        blob.make_public()

        # Create prescription record in Firestore
        prescription_data = {
            "userId": user_id,
            "imageUrl": blob.public_url,
            "storagePath": blob_path,
            "status": PrescriptionStatus.pending,
            "medicines": [],
            "createdAt": datetime.utcnow(),
        }

        doc_ref = self.db.collection("prescriptions").add(prescription_data)
        prescription_id = doc_ref[1].id

        return {"prescriptionId": prescription_id, "imageUrl": blob.public_url}

    def perform_ocr(self, prescription_id: str, image_url: str) -> dict:
        """Perform OCR using Google Vision API and extract medicine/diagnosis info via OpenAI."""
        try:
            self.db.collection("prescriptions").document(prescription_id).update(
                {"status": PrescriptionStatus.processing}
            )

            raw_text = self._google_vision_ocr(image_url)

            medicines, diagnosis, confidence = self._extract_prescription_data(raw_text)

            ocr_result = {
                "prescriptionId": prescription_id,
                "rawText": raw_text,
                "medicines": [m.dict() for m in medicines],
                "diagnosis": diagnosis,
                "confidence": confidence,
                "processedAt": datetime.utcnow(),
            }

            ocr_ref = self.db.collection("ocr_results").add(ocr_result)
            ocr_id = ocr_ref[1].id

            self.db.collection("prescriptions").document(prescription_id).update(
                {
                    "status": PrescriptionStatus.completed,
                    "medicines": [m.dict() for m in medicines],
                    "diagnosis": diagnosis,
                    "ocrResultId": ocr_id,
                }
            )

            return {
                "ocrId": ocr_id,
                "rawText": raw_text,
                "medicines": [m.dict() for m in medicines],
                "diagnosis": diagnosis,
                "confidence": confidence,
            }

        except Exception as e:
            logger.error(f"OCR error: {e}")
            self.db.collection("prescriptions").document(prescription_id).update(
                {"status": PrescriptionStatus.failed}
            )
            raise

    def _google_vision_ocr(self, image_url: str) -> str:
        """Extract text from image using Google Vision OCR."""
        try:
            vision_client = vision.ImageAnnotatorClient()
            image = vision.Image()
            image.source.image_uri = image_url
            response = vision_client.text_detection(image=image)
            texts = response.text_annotations
            if texts:
                return texts[0].description
            return ""
        except Exception as e:
            logger.warning(f"Google Vision OCR failed, using OpenAI fallback: {e}")
            return self._openai_vision_ocr(image_url)

    def _openai_vision_ocr(self, image_url: str) -> str:
        """Fallback OCR using OpenAI Vision."""
        if not self.openai_client:
            return "OCR service not configured"
        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "text": "Extract ALL text from this medical prescription image. Return only the raw text, nothing else.",
                            },
                            {"type": "image_url", "image_url": {"url": image_url}},
                        ],
                    }
                ],
                max_tokens=1000,
            )
            return response.choices[0].message.content or ""
        except Exception as e:
            logger.error(f"OpenAI Vision OCR error: {e}")
            return ""

    def _extract_prescription_data(
        self, raw_text: str
    ) -> tuple[List[Medicine], Optional[str], float]:
        """Use OpenAI to extract structured data from OCR text."""
        if not self.openai_client or not raw_text:
            return [], None, 0.0

        prompt = f"""You are a medical prescription parser. Extract structured data from this prescription text.

Prescription Text:
{raw_text}

Return a JSON object with this exact structure:
{{
  "medicines": [
    {{
      "name": "medicine name",
      "dosage": "e.g. 500mg",
      "frequency": "e.g. twice daily",
      "duration": "e.g. 7 days",
      "instructions": "e.g. after meals"
    }}
  ],
  "diagnosis": "primary diagnosis if mentioned",
  "confidence": 0.85
}}

If a field is not found, use null. Confidence should be 0-1 based on text clarity."""

        try:
            response = self.openai_client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": prompt}],
                response_format={"type": "json_object"},
                max_tokens=1000,
            )
            result = json.loads(response.choices[0].message.content)
            medicines = [Medicine(**m) for m in result.get("medicines", [])]
            diagnosis = result.get("diagnosis")
            confidence = float(result.get("confidence", 0.5))
            return medicines, diagnosis, confidence
        except Exception as e:
            logger.error(f"OpenAI extraction error: {e}")
            return [], None, 0.0

    def generate_qr(self, prescription_id: str) -> dict:
        """Generate QR code for a prescription."""
        doc = self.db.collection("prescriptions").document(prescription_id).get()
        if not doc.exists:
            raise Exception("Prescription not found")

        prescription_data = doc.to_dict()

        qr_data = {
            "prescriptionId": prescription_id,
            "patientId": prescription_data.get("userId"),
            "medicines": prescription_data.get("medicines", []),
            "diagnosis": prescription_data.get("diagnosis"),
            "generatedAt": datetime.utcnow().isoformat(),
        }

        qr = qrcode.QRCode(version=1, box_size=10, border=5)
        qr.add_data(json.dumps(qr_data))
        qr.make(fit=True)
        img = qr.make_image(fill_color="black", back_color="white")

        buffer = io.BytesIO()
        img.save(buffer, format="PNG")
        buffer.seek(0)

        # Upload QR to Firebase Storage
        bucket = get_bucket()
        qr_path = f"qr_codes/{prescription_id}.png"
        if bucket:
            blob = bucket.blob(qr_path)
            blob.upload_from_string(buffer.getvalue(), content_type="image/png")
            blob.make_public()
            qr_url = blob.public_url
        else:
            # Fallback: base64 data URL
            qr_b64 = base64.b64encode(buffer.getvalue()).decode()
            qr_url = f"data:image/png;base64,{qr_b64}"

        # Save QR record
        qr_record = {
            "prescriptionId": prescription_id,
            "qrUrl": qr_url,
            "data": qr_data,
            "createdAt": datetime.utcnow(),
        }
        self.db.collection("qr_codes").add(qr_record)

        self.db.collection("prescriptions").document(prescription_id).update(
            {"qrCodeUrl": qr_url}
        )

        return {"qrUrl": qr_url, "data": qr_data}

    def get_history(self, user_id: str, page: int = 1, page_size: int = 20) -> dict:
        docs = (
            self.db.collection("prescriptions")
            .where("userId", "==", user_id)
            .order_by("createdAt", direction="DESCENDING")
            .stream()
        )

        items = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            items.append(data)

        total = len(items)
        start = (page - 1) * page_size
        end = start + page_size
        return {
            "items": items[start:end],
            "total": total,
            "page": page,
            "pageSize": page_size,
            "hasMore": end < total,
        }
