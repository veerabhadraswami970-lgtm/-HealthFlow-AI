// ── Auth & User ─────────────────────────────────────────────────
export type UserRole = 'patient' | 'doctor' | 'admin'

export interface UserProfile {
  uid: string
  email: string
  displayName?: string
  role: UserRole
  photoURL?: string
  phone?: string
  emailVerified: boolean
  createdAt?: string
  updatedAt?: string
}

// ── Government Schemes ──────────────────────────────────────────
export interface GovernmentScheme {
  id: string
  name: string
  description: string
  category: string
  eligibilityCriteria: string[]
  benefits: string[]
  applicationProcess?: string
  documentsRequired: string[]
  officialUrl?: string
  state?: string
  isNational: boolean
  maxIncome?: number
  targetGroups: string[]
  imageUrl?: string
  isActive: boolean
  createdAt?: string
}

export interface EligibilityCheckRequest {
  age: number
  annualIncome: number
  state: string
  category?: string
  hasDisability: boolean
  isBPL: boolean
  gender?: string
  occupation?: string
}

export interface EligibilityResult {
  schemeId: string
  schemeName: string
  isEligible: boolean
  eligibilityScore: number
  reasons: string[]
  scheme: GovernmentScheme
}

// ── Prescriptions ───────────────────────────────────────────────
export type PrescriptionStatus = 'pending' | 'processing' | 'completed' | 'failed'

export interface Medicine {
  name: string
  dosage?: string
  frequency?: string
  duration?: string
  instructions?: string
}

export interface Prescription {
  id: string
  userId: string
  patientName?: string
  doctorName?: string
  date?: string
  imageUrl: string
  status: PrescriptionStatus
  medicines: Medicine[]
  diagnosis?: string
  notes?: string
  qrCodeUrl?: string
  createdAt?: string
}

export interface OCRResult {
  id: string
  prescriptionId: string
  rawText: string
  medicines: Medicine[]
  diagnosis?: string
  confidence: number
  processedAt?: string
}

// ── Medicines ───────────────────────────────────────────────────
export interface MedicineDetail {
  id: string
  name: string
  genericName?: string
  brand?: string
  manufacturer?: string
  category?: string
  composition?: string
  uses: string[]
  sideEffects: string[]
  dosage?: string
  price?: number
  requiresPrescription: boolean
  imageUrl?: string
  isAvailable: boolean
}

export interface MedicineAlternative {
  id: string
  medicineId: string
  alternativeName: string
  genericName?: string
  price?: number
  manufacturer?: string
  similarityScore: number
}

// ── Hospitals & Blood Banks ─────────────────────────────────────
export interface GeoLocation {
  latitude: number
  longitude: number
}

export interface Hospital {
  id: string
  name: string
  address: string
  city: string
  state: string
  phone?: string
  email?: string
  location?: GeoLocation
  specialties: string[]
  facilities: string[]
  emergencyAvailable: boolean
  icuBeds?: number
  generalBeds?: number
  rating?: number
  imageUrl?: string
  isGovernment: boolean
  isActive: boolean
  distanceKm?: number
}

export interface BloodBank {
  id: string
  name: string
  hospitalId?: string
  address: string
  city: string
  state: string
  phone?: string
  location?: GeoLocation
  isActive: boolean
  distanceKm?: number
  inventory?: BloodInventoryItem[]
}

export interface BloodInventoryItem {
  bloodType: string
  unitsAvailable: number
  lastUpdated?: string
}

// ── Notifications ───────────────────────────────────────────────
export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  isRead: boolean
  createdAt?: string
}

// ── Paginated Response ──────────────────────────────────────────
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
