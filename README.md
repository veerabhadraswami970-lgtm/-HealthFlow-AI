# HealthFlow AI - AI Healthcare Platform

HealthFlow AI is a production-ready, full-stack AI-powered healthcare platform that integrates government scheme recommendations, prescription OCR intelligence, medicine catalog queries with alternatives, and interactive hospital and blood bank search.

---

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + Zustand + React Query + React Router + Leaflet (OpenStreetMap)
- **Backend**: FastAPI + Firebase Admin SDK + OpenAI API + Google Vision OCR
- **Database**: Firebase Firestore
- **Authentication**: Firebase Authentication
- **Storage**: Firebase Storage

---

## Project Structure

```
project/
├── frontend/               # React Vite Application
│   ├── src/
│   │   ├── components/     # Reusable layout and UI elements
│   │   ├── lib/            # Axios instance, firebase client config
│   │   ├── pages/          # Auth, Dashboard, Modules 1-4
│   │   ├── routes/         # React Router configurations
│   │   ├── store/          # Zustand stores (auth, ui)
│   │   └── types/          # TypeScript definitions
│   └── vite.config.ts      # Vite config with API proxy
└── backend/                # FastAPI Application
    ├── app/
    │   ├── api/v1/          # Endpoints for Auth, Schemes, OCR, etc.
    │   ├── core/            # Configuration and dependencies
    │   ├── models/          # Pydantic schemas
    │   ├── services/        # Service layer (business logic)
    │   └── utils/           # Helper functions
    ├── scripts/             # Data seeding scripts
    ├── main.py              # Main FastAPI server
    └── requirements.txt     # Python requirements
```

---

## Getting Started

### 1. Prerequisites
- **Python 3.13+** (already installed on this machine)
- **Node.js 18+** (needs to be installed to run frontend npm commands)

---

### 2. Database & Auth Setup (Firebase)
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Create a new Firebase project named `HealthFlow AI`.
3. Enable **Email/Password Authentication** under Build > Authentication.
4. Enable **Cloud Firestore** in test mode or with custom security rules.
5. Enable **Cloud Storage** for prescription uploads.
6. Generate a private key for your Firebase Service Account:
   - Go to Project Settings > Service Accounts.
   - Click **Generate new private key** and save it as `backend/firebase-service-account.json`.
7. Go to Project Settings > General, scroll down to "Your apps", and create a web app. Copy the Firebase Configuration keys.

---

### 3. Backend Setup
1. Open a terminal in the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On Linux/macOS:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment variables. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your keys:
   - `FIREBASE_SERVICE_ACCOUNT_KEY` (defaults to `./firebase-service-account.json`)
   - `FIREBASE_STORAGE_BUCKET` (e.g. `your-project.appspot.com`)
   - `OPENAI_API_KEY` (for prescription JSON extraction fallback OCR)
   - `GOOGLE_CLOUD_PROJECT` (for Google Cloud Vision API OCR)

5. Seed initial data (Government Schemes, Medicines, Hospitals, Blood Banks):
   ```bash
   python scripts/seed_firestore.py
   ```

6. Run the FastAPI development server:
   ```bash
   python main.py
   ```
   The backend will run on `http://localhost:8000`. API documentation is available at `http://localhost:8000/api/docs`.

---

### 4. Frontend Setup
1. Install [Node.js](https://nodejs.org/).
2. Open a terminal in the `frontend/` directory:
   ```bash
   cd frontend
   ```
3. Install packages:
   ```bash
   npm install
   ```
4. Configure environment variables. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Open `.env.local` and paste your Firebase Client Configuration values.
5. Run the frontend development server:
   ```bash
   npm run dev
   ```
   The application will run on `http://localhost:5173`.
