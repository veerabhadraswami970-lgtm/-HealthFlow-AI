from app.core.firebase import get_db
from typing import Optional, List
import logging

logger = logging.getLogger(__name__)


class MedicinesService:

    def __init__(self):
        self.db = get_db()
        self.collection = "medicines"
        self.alternatives_collection = "medicine_alternatives"

    def search(
        self,
        query: str,
        category: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> dict:
        ref = self.db.collection(self.collection).where("isAvailable", "==", True)

        if category:
            ref = ref.where("category", "==", category)

        docs = ref.stream()
        medicines = []
        q = query.lower()
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            if query:
                if not (
                    q in data.get("name", "").lower()
                    or q in data.get("genericName", "").lower()
                    or q in data.get("brand", "").lower()
                    or q in data.get("composition", "").lower()
                ):
                    continue
            medicines.append(data)

        total = len(medicines)
        start = (page - 1) * page_size
        end = start + page_size
        return {
            "items": medicines[start:end],
            "total": total,
            "page": page,
            "pageSize": page_size,
            "hasMore": end < total,
        }

    def autocomplete(self, query: str, limit: int = 10) -> List[dict]:
        if not query or len(query) < 2:
            return []

        docs = self.db.collection(self.collection).stream()
        results = []
        q = query.lower()
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            name = data.get("name", "")
            if name.lower().startswith(q):
                results.append({"id": data["id"], "name": name, "brand": data.get("brand")})
            if len(results) >= limit:
                break
        return results

    def get_by_id(self, medicine_id: str) -> Optional[dict]:
        doc = self.db.collection(self.collection).document(medicine_id).get()
        if not doc.exists:
            return None
        data = doc.to_dict()
        data["id"] = doc.id

        # Get image if available
        img_doc = (
            self.db.collection("medicine_images")
            .where("medicineId", "==", medicine_id)
            .limit(1)
            .stream()
        )
        for img in img_doc:
            data["imageUrl"] = img.to_dict().get("url")
            break

        return data

    def get_alternatives(self, medicine_id: str) -> List[dict]:
        docs = (
            self.db.collection(self.alternatives_collection)
            .where("medicineId", "==", medicine_id)
            .stream()
        )
        alternatives = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            alternatives.append(data)
        return sorted(alternatives, key=lambda x: x.get("similarityScore", 0), reverse=True)
