from app.core.firebase import get_db
from typing import Optional, List
import math
import logging

logger = logging.getLogger(__name__)


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance in km between two geo coordinates."""
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c


class HospitalsService:

    def __init__(self):
        self.db = get_db()
        self.hospitals_collection = "hospitals"
        self.blood_banks_collection = "blood_banks"
        self.blood_inventory_collection = "blood_inventory"

    def get_nearby_hospitals(
        self,
        lat: float,
        lon: float,
        radius_km: float = 20.0,
        specialty: Optional[str] = None,
        emergency_only: bool = False,
        limit: int = 20,
    ) -> List[dict]:
        ref = self.db.collection(self.hospitals_collection).where("isActive", "==", True)

        if emergency_only:
            ref = ref.where("emergencyAvailable", "==", True)

        docs = ref.stream()
        hospitals = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id

            location = data.get("location")
            if location:
                dist = haversine_distance(
                    lat, lon,
                    location.get("latitude", 0),
                    location.get("longitude", 0)
                )
                if dist <= radius_km:
                    data["distanceKm"] = round(dist, 2)

                    if specialty and specialty not in data.get("specialties", []):
                        continue

                    hospitals.append(data)

        hospitals.sort(key=lambda x: x.get("distanceKm", 9999))
        return hospitals[:limit]

    def search_hospitals(
        self,
        query: str = "",
        city: Optional[str] = None,
        state: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> dict:
        ref = self.db.collection(self.hospitals_collection).where("isActive", "==", True)

        if city:
            ref = ref.where("city", "==", city)
        if state:
            ref = ref.where("state", "==", state)

        docs = ref.stream()
        hospitals = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            if query:
                q = query.lower()
                if not (
                    q in data.get("name", "").lower()
                    or q in data.get("address", "").lower()
                ):
                    continue
            hospitals.append(data)

        total = len(hospitals)
        start = (page - 1) * page_size
        end = start + page_size
        return {
            "items": hospitals[start:end],
            "total": total,
            "page": page,
            "pageSize": page_size,
            "hasMore": end < total,
        }

    def get_hospital_by_id(self, hospital_id: str) -> Optional[dict]:
        doc = self.db.collection(self.hospitals_collection).document(hospital_id).get()
        if not doc.exists:
            return None
        data = doc.to_dict()
        data["id"] = doc.id
        return data

    def get_nearby_blood_banks(
        self,
        lat: float,
        lon: float,
        blood_type: Optional[str] = None,
        radius_km: float = 30.0,
        limit: int = 20,
    ) -> List[dict]:
        docs = (
            self.db.collection(self.blood_banks_collection)
            .where("isActive", "==", True)
            .stream()
        )

        blood_banks = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id

            location = data.get("location")
            if location:
                dist = haversine_distance(
                    lat, lon,
                    location.get("latitude", 0),
                    location.get("longitude", 0)
                )
                if dist <= radius_km:
                    data["distanceKm"] = round(dist, 2)
                    blood_banks.append(data)

        # Fetch inventory and filter by blood type
        if blood_type:
            filtered = []
            for bb in blood_banks:
                inventory = self.get_blood_inventory(bb["id"])
                bb["inventory"] = inventory
                for item in inventory:
                    if item.get("bloodType") == blood_type and item.get("unitsAvailable", 0) > 0:
                        filtered.append(bb)
                        break
            blood_banks = filtered

        blood_banks.sort(key=lambda x: x.get("distanceKm", 9999))
        return blood_banks[:limit]

    def get_blood_inventory(self, blood_bank_id: str) -> List[dict]:
        docs = (
            self.db.collection(self.blood_inventory_collection)
            .where("bloodBankId", "==", blood_bank_id)
            .stream()
        )
        inventory = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            inventory.append(data)
        return inventory
