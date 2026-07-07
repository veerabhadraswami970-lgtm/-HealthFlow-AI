"""
Firestore Seed Script — HealthFlow AI
Run: python scripts/seed_firestore.py

Requires: FIREBASE_SERVICE_ACCOUNT_KEY set in .env
"""
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
load_dotenv()

import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime

# Initialize Firebase
key_path = os.environ.get("FIREBASE_SERVICE_ACCOUNT_KEY", "./firebase-service-account.json")
cred = credentials.Certificate(key_path)
firebase_admin.initialize_app(cred)
db = firestore.client()


def seed_government_schemes():
    print("Seeding government_schemes...")
    schemes = [
        {
            "name": "Ayushman Bharat - PM-JAY",
            "description": "Pradhan Mantri Jan Arogya Yojana provides health coverage of ₹5 lakh per family per year for secondary and tertiary care hospitalization.",
            "category": "Health Insurance",
            "eligibilityCriteria": ["Must be in SECC database", "BPL families", "Vulnerable occupational categories"],
            "benefits": ["₹5 lakh annual health coverage", "Cashless treatment", "All pre-existing conditions covered"],
            "applicationProcess": "Enroll through Common Service Centre or Ayushman Bharat portal",
            "documentsRequired": ["Aadhaar Card", "Ration Card", "SECC beneficiary letter"],
            "officialUrl": "https://pmjay.gov.in",
            "state": None,
            "isNational": True,
            "maxIncome": 200000.0,
            "targetGroups": ["SC", "ST", "OBC", "General"],
            "isBPL_required": False,
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Pradhan Mantri Surakshit Matritva Abhiyan",
            "description": "Free antenatal care services to pregnant women on the 9th of every month at government health facilities.",
            "category": "Maternal Health",
            "eligibilityCriteria": ["Pregnant women in 2nd or 3rd trimester", "Any economic background"],
            "benefits": ["Free antenatal checkups", "Blood tests", "Ultrasonography", "Counseling"],
            "applicationProcess": "Visit nearest government health centre on 9th of each month",
            "documentsRequired": ["Aadhaar Card", "Mother and Child Protection Card"],
            "officialUrl": "https://pmsma.nhp.gov.in",
            "state": None,
            "isNational": True,
            "maxIncome": None,
            "targetGroups": ["Women"],
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Rashtriya Swasthya Bima Yojana",
            "description": "Health insurance scheme for Below Poverty Line (BPL) families, providing up to ₹30,000 coverage.",
            "category": "Health Insurance",
            "eligibilityCriteria": ["BPL family", "Enrolled in BPL list of respective state"],
            "benefits": ["₹30,000 annual hospitalization cover", "Cashless services at empanelled hospitals"],
            "applicationProcess": "Register at nearest government office with BPL certificate",
            "documentsRequired": ["BPL Certificate", "Aadhaar Card", "Family Photo"],
            "officialUrl": "https://www.rsby.gov.in",
            "state": None,
            "isNational": True,
            "maxIncome": 100000.0,
            "targetGroups": ["SC", "ST", "OBC"],
            "requiresBPL": True,
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Chief Minister's Comprehensive Health Insurance Scheme - Tamil Nadu",
            "description": "State-sponsored health insurance providing ₹5 lakh per year for families with annual income up to ₹72,000.",
            "category": "Health Insurance",
            "eligibilityCriteria": ["Tamil Nadu resident", "Annual income less than ₹72,000"],
            "benefits": ["₹5 lakh annual coverage", "Over 1000 procedures covered", "Pre and post hospitalization"],
            "applicationProcess": "Apply at district collectorate or online portal",
            "documentsRequired": ["Aadhaar", "Ration Card", "Income Certificate"],
            "officialUrl": "https://www.cmchistn.com",
            "state": "Tamil Nadu",
            "isNational": False,
            "maxIncome": 72000.0,
            "targetGroups": ["General", "SC", "ST", "OBC"],
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "National Health Mission",
            "description": "Comprehensive health program targeting rural areas with improved access to essential healthcare services.",
            "category": "Rural Health",
            "eligibilityCriteria": ["Rural residents", "BPL preferred", "SC/ST communities"],
            "benefits": ["Free OPD", "Free medicines", "Free diagnostic tests", "Referral services"],
            "applicationProcess": "Visit nearest PHC/CHC/Sub-health centre",
            "documentsRequired": ["Aadhaar Card"],
            "officialUrl": "https://nhm.gov.in",
            "state": None,
            "isNational": True,
            "maxIncome": None,
            "targetGroups": ["SC", "ST", "OBC", "Women", "Children"],
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
    ]

    for scheme in schemes:
        db.collection("government_schemes").add(scheme)
    print(f"  ✓ Added {len(schemes)} government schemes")


def seed_medicines():
    print("Seeding medicines...")
    medicines = [
        {
            "name": "Paracetamol",
            "genericName": "Acetaminophen",
            "brand": "Calpol",
            "manufacturer": "GSK",
            "category": "Analgesic/Antipyretic",
            "composition": "Paracetamol 500mg",
            "uses": ["Fever", "Mild to moderate pain", "Headache"],
            "sideEffects": ["Nausea (rare)", "Liver damage (overdose)"],
            "dosage": "500mg-1000mg every 4-6 hours",
            "price": 12.0,
            "requiresPrescription": False,
            "isAvailable": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Amoxicillin",
            "genericName": "Amoxicillin Trihydrate",
            "brand": "Amoxil",
            "manufacturer": "Cipla",
            "category": "Antibiotic",
            "composition": "Amoxicillin 500mg",
            "uses": ["Bacterial infections", "Respiratory infections", "UTI"],
            "sideEffects": ["Diarrhea", "Rash", "Nausea"],
            "dosage": "250-500mg three times daily",
            "price": 45.0,
            "requiresPrescription": True,
            "isAvailable": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Metformin",
            "genericName": "Metformin Hydrochloride",
            "brand": "Glucophage",
            "manufacturer": "Sun Pharma",
            "category": "Antidiabetic",
            "composition": "Metformin HCl 500mg",
            "uses": ["Type 2 Diabetes", "Blood glucose control"],
            "sideEffects": ["Nausea", "Diarrhea", "Stomach upset"],
            "dosage": "500mg twice daily with meals",
            "price": 35.0,
            "requiresPrescription": True,
            "isAvailable": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Atorvastatin",
            "genericName": "Atorvastatin Calcium",
            "brand": "Lipitor",
            "manufacturer": "Pfizer",
            "category": "Statin/Cholesterol",
            "composition": "Atorvastatin 10mg",
            "uses": ["High cholesterol", "Cardiovascular disease prevention"],
            "sideEffects": ["Muscle pain", "Liver enzyme elevation"],
            "dosage": "10-80mg once daily",
            "price": 120.0,
            "requiresPrescription": True,
            "isAvailable": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Omeprazole",
            "genericName": "Omeprazole",
            "brand": "Prilosec",
            "manufacturer": "AstraZeneca",
            "category": "Proton Pump Inhibitor",
            "composition": "Omeprazole 20mg",
            "uses": ["Acid reflux", "GERD", "Stomach ulcers", "Heartburn"],
            "sideEffects": ["Headache", "Diarrhea", "Abdominal pain"],
            "dosage": "20mg once daily before meals",
            "price": 55.0,
            "requiresPrescription": False,
            "isAvailable": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Azithromycin",
            "genericName": "Azithromycin Dihydrate",
            "brand": "Zithromax",
            "manufacturer": "Pfizer",
            "category": "Antibiotic",
            "composition": "Azithromycin 500mg",
            "uses": ["Bacterial infections", "Pneumonia", "Throat infections"],
            "sideEffects": ["Nausea", "Diarrhea", "Abdominal pain"],
            "dosage": "500mg once daily for 3-5 days",
            "price": 85.0,
            "requiresPrescription": True,
            "isAvailable": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Cetirizine",
            "genericName": "Cetirizine Hydrochloride",
            "brand": "Zyrtec",
            "manufacturer": "UCB",
            "category": "Antihistamine",
            "composition": "Cetirizine HCl 10mg",
            "uses": ["Allergic rhinitis", "Urticaria", "Hay fever"],
            "sideEffects": ["Drowsiness", "Dry mouth", "Dizziness"],
            "dosage": "10mg once daily",
            "price": 25.0,
            "requiresPrescription": False,
            "isAvailable": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Ibuprofen",
            "genericName": "Ibuprofen",
            "brand": "Brufen",
            "manufacturer": "Abbott",
            "category": "NSAID",
            "composition": "Ibuprofen 400mg",
            "uses": ["Pain relief", "Fever", "Inflammation", "Arthritis"],
            "sideEffects": ["Stomach upset", "GI bleeding (long-term)"],
            "dosage": "200-400mg every 4-6 hours",
            "price": 18.0,
            "requiresPrescription": False,
            "isAvailable": True,
            "createdAt": datetime.utcnow(),
        },
    ]

    medicine_ids = {}
    for medicine in medicines:
        ref = db.collection("medicines").add(medicine)
        medicine_ids[medicine["name"]] = ref[1].id

    print(f"  ✓ Added {len(medicines)} medicines")

    # Seed alternatives
    alternatives = [
        {"medicineId": medicine_ids.get("Paracetamol", ""), "alternativeName": "Ibuprofen", "genericName": "Ibuprofen", "price": 18.0, "similarityScore": 0.75},
        {"medicineId": medicine_ids.get("Amoxicillin", ""), "alternativeName": "Azithromycin", "genericName": "Azithromycin", "price": 85.0, "similarityScore": 0.80},
        {"medicineId": medicine_ids.get("Cetirizine", ""), "alternativeName": "Loratadine", "genericName": "Loratadine", "price": 22.0, "similarityScore": 0.90},
    ]
    for alt in alternatives:
        if alt["medicineId"]:
            db.collection("medicine_alternatives").add(alt)
    print(f"  ✓ Added {len(alternatives)} alternatives")


def seed_hospitals():
    print("Seeding hospitals...")
    hospitals = [
        {
            "name": "Apollo Hospitals",
            "address": "21, Greams Lane, Off Greams Road",
            "city": "Chennai",
            "state": "Tamil Nadu",
            "phone": "+91-44-28296000",
            "email": "apollochennai@apollohospitals.com",
            "location": {"latitude": 13.0600, "longitude": 80.2573},
            "specialties": ["Cardiology", "Oncology", "Neurology", "Orthopedics"],
            "facilities": ["ICU", "NICU", "Emergency", "OT", "Blood Bank"],
            "emergencyAvailable": True,
            "icuBeds": 100,
            "generalBeds": 500,
            "rating": 4.5,
            "isGovernment": False,
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Government General Hospital",
            "address": "Park Town",
            "city": "Chennai",
            "state": "Tamil Nadu",
            "phone": "+91-44-25305000",
            "email": None,
            "location": {"latitude": 13.0827, "longitude": 80.2773},
            "specialties": ["General Medicine", "Surgery", "Pediatrics", "Gynecology"],
            "facilities": ["Emergency", "OT", "Blood Bank", "ICU"],
            "emergencyAvailable": True,
            "icuBeds": 50,
            "generalBeds": 1200,
            "rating": 3.8,
            "isGovernment": True,
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Fortis Hospital",
            "address": "154, Bannerghatta Road",
            "city": "Bangalore",
            "state": "Karnataka",
            "phone": "+91-80-66214444",
            "email": "fortis.bangalore@fortishealthcare.com",
            "location": {"latitude": 12.8832, "longitude": 77.5862},
            "specialties": ["Cardiac Surgery", "Liver Transplant", "Oncology"],
            "facilities": ["ICU", "NICU", "Emergency", "OT"],
            "emergencyAvailable": True,
            "icuBeds": 80,
            "generalBeds": 400,
            "rating": 4.3,
            "isGovernment": False,
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "AIIMS New Delhi",
            "address": "Ansari Nagar East, New Delhi",
            "city": "New Delhi",
            "state": "Delhi",
            "phone": "+91-11-26588500",
            "email": None,
            "location": {"latitude": 28.5665, "longitude": 77.2100},
            "specialties": ["All specialties", "Research", "Trauma"],
            "facilities": ["Trauma Centre", "ICU", "NICU", "OT", "Blood Bank"],
            "emergencyAvailable": True,
            "icuBeds": 200,
            "generalBeds": 2500,
            "rating": 4.7,
            "isGovernment": True,
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
    ]

    hospital_ids = []
    for hospital in hospitals:
        ref = db.collection("hospitals").add(hospital)
        hospital_ids.append(ref[1].id)
    print(f"  ✓ Added {len(hospitals)} hospitals")

    # Seed blood banks
    blood_banks = [
        {
            "name": "Apollo Blood Bank",
            "hospitalId": hospital_ids[0] if hospital_ids else None,
            "address": "21, Greams Lane",
            "city": "Chennai",
            "state": "Tamil Nadu",
            "phone": "+91-44-28296100",
            "location": {"latitude": 13.0600, "longitude": 80.2573},
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "Red Cross Blood Bank Chennai",
            "hospitalId": None,
            "address": "2, Ritherdon Road",
            "city": "Chennai",
            "state": "Tamil Nadu",
            "phone": "+91-44-25323482",
            "location": {"latitude": 13.0730, "longitude": 80.2620},
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
        {
            "name": "AIIMS Blood Bank",
            "hospitalId": hospital_ids[3] if len(hospital_ids) > 3 else None,
            "address": "Ansari Nagar East",
            "city": "New Delhi",
            "state": "Delhi",
            "phone": "+91-11-26588700",
            "location": {"latitude": 28.5665, "longitude": 77.2100},
            "isActive": True,
            "createdAt": datetime.utcnow(),
        },
    ]

    blood_bank_ids = []
    for bb in blood_banks:
        ref = db.collection("blood_banks").add(bb)
        blood_bank_ids.append(ref[1].id)
    print(f"  ✓ Added {len(blood_banks)} blood banks")

    # Seed blood inventory
    blood_types = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
    import random
    for bb_id in blood_bank_ids:
        for bt in blood_types:
            db.collection("blood_inventory").add({
                "bloodBankId": bb_id,
                "bloodType": bt,
                "unitsAvailable": random.randint(0, 50),
                "lastUpdated": datetime.utcnow(),
            })
    print(f"  ✓ Added blood inventory for {len(blood_bank_ids)} blood banks")


def main():
    print("=" * 50)
    print("HealthFlow AI — Firestore Seed Script")
    print("=" * 50)

    seed_government_schemes()
    seed_medicines()
    seed_hospitals()

    print("=" * 50)
    print("✅ Seeding complete!")
    print("=" * 50)


if __name__ == "__main__":
    main()
