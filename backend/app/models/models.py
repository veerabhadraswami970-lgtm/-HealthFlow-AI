from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    patient = "patient"
    doctor = "doctor"
    admin = "admin"


class UserProfile(BaseModel):
    uid: str
    email: str
    displayName: Optional[str] = None
    role: UserRole = UserRole.patient
    photoURL: Optional[str] = None
    phone: Optional[str] = None
    emailVerified: bool = False
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None


class UserUpdateRequest(BaseModel):
    displayName: Optional[str] = None
    phone: Optional[str] = None
    photoURL: Optional[str] = None
    role: Optional[UserRole] = None


# ── Government Schemes ─────────────────────────────────────────
class GovernmentScheme(BaseModel):
    id: Optional[str] = None
    name: str
    description: str
    category: str
    eligibilityCriteria: List[str] = []
    benefits: List[str] = []
    applicationProcess: Optional[str] = None
    documentsRequired: List[str] = []
    officialUrl: Optional[str] = None
    state: Optional[str] = None
    isNational: bool = True
    maxIncome: Optional[float] = None
    targetGroups: List[str] = []
    imageUrl: Optional[str] = None
    isActive: bool = True
    createdAt: Optional[datetime] = None


class EligibilityCheckRequest(BaseModel):
    age: int
    annualIncome: float
    state: str
    category: Optional[str] = None  # SC/ST/OBC/General
    hasDisability: bool = False
    isBPL: bool = False
    gender: Optional[str] = None
    occupation: Optional[str] = None


class EligibilityResult(BaseModel):
    schemeId: str
    schemeName: str
    isEligible: bool
    eligibilityScore: float
    reasons: List[str] = []


class SchemeRecommendation(BaseModel):
    schemes: List[GovernmentScheme]
    totalCount: int


# ── Prescriptions ───────────────────────────────────────────────
class PrescriptionStatus(str, Enum):
    pending = "pending"
    processing = "processing"
    completed = "completed"
    failed = "failed"


class Medicine(BaseModel):
    name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None
    instructions: Optional[str] = None


class Prescription(BaseModel):
    id: Optional[str] = None
    userId: str
    patientName: Optional[str] = None
    doctorName: Optional[str] = None
    date: Optional[str] = None
    imageUrl: str
    status: PrescriptionStatus = PrescriptionStatus.pending
    medicines: List[Medicine] = []
    diagnosis: Optional[str] = None
    notes: Optional[str] = None
    qrCodeUrl: Optional[str] = None
    createdAt: Optional[datetime] = None


class OCRResult(BaseModel):
    id: Optional[str] = None
    prescriptionId: str
    rawText: str
    medicines: List[Medicine] = []
    diagnosis: Optional[str] = None
    confidence: float = 0.0
    processedAt: Optional[datetime] = None


# ── Medicines ───────────────────────────────────────────────────
class MedicineDetail(BaseModel):
    id: Optional[str] = None
    name: str
    genericName: Optional[str] = None
    brand: Optional[str] = None
    manufacturer: Optional[str] = None
    category: Optional[str] = None
    composition: Optional[str] = None
    uses: List[str] = []
    sideEffects: List[str] = []
    dosage: Optional[str] = None
    price: Optional[float] = None
    requiresPrescription: bool = True
    imageUrl: Optional[str] = None
    isAvailable: bool = True


class MedicineAlternative(BaseModel):
    id: Optional[str] = None
    medicineId: str
    alternativeName: str
    genericName: Optional[str] = None
    price: Optional[float] = None
    manufacturer: Optional[str] = None
    similarityScore: float = 0.0


# ── Hospitals & Blood Banks ─────────────────────────────────────
class GeoLocation(BaseModel):
    latitude: float
    longitude: float


class Hospital(BaseModel):
    id: Optional[str] = None
    name: str
    address: str
    city: str
    state: str
    phone: Optional[str] = None
    email: Optional[str] = None
    location: Optional[GeoLocation] = None
    specialties: List[str] = []
    facilities: List[str] = []
    emergencyAvailable: bool = False
    icuBeds: Optional[int] = None
    generalBeds: Optional[int] = None
    rating: Optional[float] = None
    imageUrl: Optional[str] = None
    isGovernment: bool = False
    isActive: bool = True


class BloodBank(BaseModel):
    id: Optional[str] = None
    name: str
    hospitalId: Optional[str] = None
    address: str
    city: str
    state: str
    phone: Optional[str] = None
    location: Optional[GeoLocation] = None
    isActive: bool = True


class BloodInventoryItem(BaseModel):
    bloodType: str  # A+, A-, B+, B-, AB+, AB-, O+, O-
    unitsAvailable: int
    lastUpdated: Optional[datetime] = None


class BloodInventory(BaseModel):
    bloodBankId: str
    inventory: List[BloodInventoryItem] = []


# ── Notifications ───────────────────────────────────────────────
class Notification(BaseModel):
    id: Optional[str] = None
    userId: str
    title: str
    message: str
    type: str = "info"  # info, warning, success, error
    isRead: bool = False
    createdAt: Optional[datetime] = None


# ── Common Response ─────────────────────────────────────────────
class SuccessResponse(BaseModel):
    success: bool = True
    message: str
    data: Optional[dict] = None


class PaginatedResponse(BaseModel):
    items: list
    total: int
    page: int = 1
    pageSize: int = 20
    hasMore: bool = False
