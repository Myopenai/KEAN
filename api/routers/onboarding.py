"""
Partner-Onboarding-Wizard mit Unternehmer-ID-Verifikation & KYC-Stub
"""
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime
import uuid
import re

router = APIRouter(prefix="/onboarding", tags=["Onboarding"])

# ========== Models ==========
class OnboardingStep1(BaseModel):
    entrepreneur_id: str
    company_name: str
    legal_form: str  # GmbH, BV, Einzelunternehmen, etc.
    registration_number: Optional[str] = None  # Handelsregisternummer
    country: str  # DE, NL
    
    @validator('entrepreneur_id')
    def validate_entrepreneur_id(cls, v):
        # DE: 11-stellig, NL: 8-stellig + 4-stellig
        if not re.match(r'^[A-Z0-9]{8,15}$', v):
            raise ValueError('Ungültige Unternehmer-ID Format')
        return v
    
    @validator('country')
    def validate_country(cls, v):
        if v not in ['DE', 'NL']:
            raise ValueError('Nur DE oder NL erlaubt')
        return v

class OnboardingStep2(BaseModel):
    contact_person: str
    email: EmailStr
    phone: str
    address_street: str
    address_city: str
    address_zip: str
    address_country: str

class OnboardingStep3(BaseModel):
    sector: str
    description: str
    employee_count: int
    annual_revenue_range: str  # < 100k, 100k-500k, 500k-1M, > 1M
    seeking: List[str] = []
    offering: List[str] = []

class OnboardingStep4(BaseModel):
    """KYC (Know Your Customer) - Dokumente"""
    id_document_type: str  # Personalausweis, Pass, Handelsregisterauszug
    id_document_number: str
    id_document_expiry: Optional[str] = None
    proof_of_address_uploaded: bool = False
    business_license_uploaded: bool = False

class OnboardingComplete(BaseModel):
    session_id: str
    step1: OnboardingStep1
    step2: OnboardingStep2
    step3: OnboardingStep3
    step4: OnboardingStep4
    terms_accepted: bool
    privacy_accepted: bool

# ========== In-Memory Session Store (Production: Redis) ==========
onboarding_sessions = {}

# ========== Endpoints ==========

@router.post("/start")
async def start_onboarding():
    """
    Startet neuen Onboarding-Prozess
    
    Returns:
        session_id: UUID für Multi-Step-Tracking
    """
    session_id = str(uuid.uuid4())
    onboarding_sessions[session_id] = {
        "started_at": datetime.now().isoformat(),
        "current_step": 1,
        "data": {}
    }
    
    return {
        "session_id": session_id,
        "message": "Onboarding gestartet. Bitte Step 1 ausfüllen."
    }

@router.post("/step1/{session_id}")
async def submit_step1(session_id: str, data: OnboardingStep1):
    """
    Step 1: Unternehmensdaten & Unternehmer-ID Verifikation
    """
    if session_id not in onboarding_sessions:
        raise HTTPException(404, "Session nicht gefunden")
    
    # Validate Entrepreneur ID (Demo: immer OK)
    verification_result = await verify_entrepreneur_id(
        data.entrepreneur_id, 
        data.country
    )
    
    if not verification_result["valid"]:
        raise HTTPException(400, f"Unternehmer-ID ungültig: {verification_result['reason']}")
    
    # Save
    onboarding_sessions[session_id]["data"]["step1"] = data.dict()
    onboarding_sessions[session_id]["current_step"] = 2
    
    return {
        "success": True,
        "next_step": 2,
        "message": "✅ Unternehmer-ID verifiziert"
    }

@router.post("/step2/{session_id}")
async def submit_step2(session_id: str, data: OnboardingStep2):
    """
    Step 2: Kontaktdaten
    """
    if session_id not in onboarding_sessions:
        raise HTTPException(404, "Session nicht gefunden")
    
    onboarding_sessions[session_id]["data"]["step2"] = data.dict()
    onboarding_sessions[session_id]["current_step"] = 3
    
    return {
        "success": True,
        "next_step": 3,
        "message": "✅ Kontaktdaten gespeichert"
    }

@router.post("/step3/{session_id}")
async def submit_step3(session_id: str, data: OnboardingStep3):
    """
    Step 3: Geschäftsprofil
    """
    if session_id not in onboarding_sessions:
        raise HTTPException(404, "Session nicht gefunden")
    
    onboarding_sessions[session_id]["data"]["step3"] = data.dict()
    onboarding_sessions[session_id]["current_step"] = 4
    
    return {
        "success": True,
        "next_step": 4,
        "message": "✅ Geschäftsprofil erstellt"
    }

@router.post("/step4/{session_id}")
async def submit_step4(session_id: str, data: OnboardingStep4):
    """
    Step 4: KYC (Know Your Customer)
    """
    if session_id not in onboarding_sessions:
        raise HTTPException(404, "Session nicht gefunden")
    
    # KYC Validation
    if not data.proof_of_address_uploaded:
        raise HTTPException(400, "Adressnachweis fehlt")
    
    if not data.business_license_uploaded:
        raise HTTPException(400, "Gewerbeanmeldung fehlt")
    
    onboarding_sessions[session_id]["data"]["step4"] = data.dict()
    onboarding_sessions[session_id]["current_step"] = 5
    onboarding_sessions[session_id]["kyc_status"] = "pending_review"
    
    return {
        "success": True,
        "next_step": 5,
        "message": "✅ KYC-Dokumente hochgeladen. Prüfung läuft..."
    }

@router.post("/complete/{session_id}")
async def complete_onboarding(
    session_id: str, 
    terms_accepted: bool,
    privacy_accepted: bool,
    background_tasks: BackgroundTasks
):
    """
    Finalisiert Onboarding & erstellt Account
    """
    if session_id not in onboarding_sessions:
        raise HTTPException(404, "Session nicht gefunden")
    
    if not terms_accepted or not privacy_accepted:
        raise HTTPException(400, "AGBs und Datenschutz müssen akzeptiert werden")
    
    session = onboarding_sessions[session_id]
    
    # Check all steps completed
    if session["current_step"] < 5:
        raise HTTPException(400, f"Onboarding unvollständig. Aktueller Step: {session['current_step']}")
    
    # Create user account (Integration mit /auth/register)
    from api.routers.auth import create_user  # type: ignore
    
    step1 = session["data"]["step1"]
    step2 = session["data"]["step2"]
    
    user = await create_user(
        entrepreneur_id=step1["entrepreneur_id"],
        company_name=step1["company_name"],
        email=step2["email"],
        password="temp_password_123"  # User muss später ändern
    )
    
    # Background: Send welcome email
    background_tasks.add_task(send_welcome_email, step2["email"], user["id"])
    
    # Cleanup session
    onboarding_sessions[session_id]["completed_at"] = datetime.now().isoformat()
    onboarding_sessions[session_id]["user_id"] = user["id"]
    
    return {
        "success": True,
        "user_id": user["id"],
        "entrepreneur_id": step1["entrepreneur_id"],
        "message": "🎉 Onboarding abgeschlossen! Willkommen bei KEAN.",
        "next_steps": [
            "1. Passwort ändern",
            "2. Profil vervollständigen",
            "3. Erstes Produkt anlegen"
        ]
    }

@router.get("/status/{session_id}")
async def get_onboarding_status(session_id: str):
    """
    Prüft Status des Onboarding-Prozesses
    """
    if session_id not in onboarding_sessions:
        raise HTTPException(404, "Session nicht gefunden")
    
    session = onboarding_sessions[session_id]
    
    return {
        "session_id": session_id,
        "current_step": session["current_step"],
        "started_at": session["started_at"],
        "completed": session.get("completed_at") is not None,
        "kyc_status": session.get("kyc_status", "not_started"),
        "progress_percent": (session["current_step"] / 5) * 100
    }

# ========== Helper Functions ==========

async def verify_entrepreneur_id(entrepreneur_id: str, country: str) -> dict:
    """
    Verifiziert Unternehmer-ID mit externen Registern
    
    Production: Integration mit:
    - DE: Handelsregister API (handelsregister.de)
    - NL: KVK API (kvk.nl)
    """
    # Demo: Immer valid
    return {
        "valid": True,
        "company_name": "Beispiel GmbH",
        "registration_number": "HRB 12345",
        "verified_at": datetime.now().isoformat()
    }

async def send_welcome_email(email: str, user_id: str):
    """
    Sendet Willkommens-E-Mail
    
    Production: SendGrid, Mailgun, AWS SES
    """
    print(f"📧 Welcome email sent to {email} (User ID: {user_id})")
    # TODO: Implement real email sending

# ========== Upload Helpers (für KYC-Dokumente) ==========

@router.post("/upload/document")
async def upload_document(
    session_id: str,
    document_type: str,  # id_card, proof_of_address, business_license
    file: bytes
):
    """
    Upload KYC-Dokumente
    
    Production: S3/MinIO Storage
    """
    if session_id not in onboarding_sessions:
        raise HTTPException(404, "Session nicht gefunden")
    
    # Save to storage (Demo: in-memory)
    if "uploads" not in onboarding_sessions[session_id]:
        onboarding_sessions[session_id]["uploads"] = {}
    
    file_id = str(uuid.uuid4())
    onboarding_sessions[session_id]["uploads"][document_type] = {
        "file_id": file_id,
        "uploaded_at": datetime.now().isoformat(),
        "size_bytes": len(file)
    }
    
    return {
        "success": True,
        "file_id": file_id,
        "document_type": document_type,
        "message": f"✅ {document_type} hochgeladen"
    }


