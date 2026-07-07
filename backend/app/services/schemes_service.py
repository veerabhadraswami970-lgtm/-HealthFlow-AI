from app.core.firebase import get_db
from app.models.models import GovernmentScheme, EligibilityCheckRequest, EligibilityResult
from typing import List, Optional
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class SchemesService:

    def __init__(self):
        self.db = get_db()
        self.collection = "government_schemes"
        self.rules_collection = "eligibility_rules"

    def search_schemes(
        self,
        query: str = "",
        category: Optional[str] = None,
        state: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
    ) -> dict:
        ref = self.db.collection(self.collection).where("isActive", "==", True)

        if state:
            ref = ref.where("state", "==", state)
        if category:
            ref = ref.where("category", "==", category)

        docs = ref.stream()
        schemes = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            # Text search filter
            if query:
                q = query.lower()
                if not (
                    q in data.get("name", "").lower()
                    or q in data.get("description", "").lower()
                    or q in data.get("category", "").lower()
                ):
                    continue
            schemes.append(data)

        total = len(schemes)
        start = (page - 1) * page_size
        end = start + page_size
        return {
            "items": schemes[start:end],
            "total": total,
            "page": page,
            "pageSize": page_size,
            "hasMore": end < total,
        }

    def get_scheme_by_id(self, scheme_id: str) -> Optional[dict]:
        doc = self.db.collection(self.collection).document(scheme_id).get()
        if not doc.exists:
            return None
        data = doc.to_dict()
        data["id"] = doc.id
        return data

    def check_eligibility(
        self, eligibility_request: EligibilityCheckRequest
    ) -> List[dict]:
        # Get all active schemes
        docs = (
            self.db.collection(self.collection)
            .where("isActive", "==", True)
            .stream()
        )

        results = []
        for doc in docs:
            scheme = doc.to_dict()
            scheme["id"] = doc.id

            score = 0.0
            reasons = []
            is_eligible = True

            # Income check
            max_income = scheme.get("maxIncome")
            if max_income and eligibility_request.annualIncome > max_income:
                is_eligible = False
                reasons.append(
                    f"Annual income exceeds limit of ₹{max_income:,.0f}"
                )
            elif max_income:
                score += 30
                reasons.append("Income within eligible range")

            # BPL check
            if scheme.get("requiresBPL", False) and not eligibility_request.isBPL:
                is_eligible = False
                reasons.append("BPL card required")
            elif eligibility_request.isBPL:
                score += 20

            # State check
            scheme_state = scheme.get("state")
            if scheme_state and scheme_state != eligibility_request.state and not scheme.get("isNational", True):
                is_eligible = False
                reasons.append(f"Scheme is only for {scheme_state} residents")
            else:
                score += 25

            # Target group check
            target_groups = scheme.get("targetGroups", [])
            if target_groups and eligibility_request.category:
                if eligibility_request.category in target_groups:
                    score += 25
                    reasons.append(f"Eligible as {eligibility_request.category} category")

            if is_eligible:
                score = max(score, 50.0)

            results.append(
                {
                    "schemeId": scheme["id"],
                    "schemeName": scheme.get("name", ""),
                    "isEligible": is_eligible,
                    "eligibilityScore": min(score, 100.0),
                    "reasons": reasons,
                    "scheme": scheme,
                }
            )

        # Sort by eligibility score descending
        results.sort(key=lambda x: x["eligibilityScore"], reverse=True)
        return results

    def get_recommendations(
        self, user_profile: dict, limit: int = 5
    ) -> List[dict]:
        docs = (
            self.db.collection(self.collection)
            .where("isActive", "==", True)
            .limit(limit * 2)
            .stream()
        )

        schemes = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            schemes.append(data)

        return schemes[:limit]
