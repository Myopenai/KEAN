"""
Partner-Upload Router – CSV/Excel → API Ingestion
Erlaubt autorisierten Partnern, Unternehmen & Events hochzuladen
"""
from fastapi import APIRouter, File, UploadFile, HTTPException, Depends, BackgroundTasks
from fastapi.responses import JSONResponse
from typing import List, Optional
import pandas as pd
import io
import json
from datetime import datetime
from pydantic import BaseModel, validator

router = APIRouter(prefix="/upload", tags=["Upload"])

# --- Models ---
class UploadResponse(BaseModel):
    success: bool
    message: str
    inserted: int
    errors: List[str] = []
    preview: List[dict] = []

class ValidationResult(BaseModel):
    valid: bool
    errors: List[str]
    warnings: List[str] = []

# --- Validation Rules ---
COMPANY_REQUIRED_FIELDS = ["name", "sector", "location", "country"]
EVENT_REQUIRED_FIELDS = ["title", "date", "location", "category"]

def validate_company_row(row: dict, index: int) -> ValidationResult:
    """Validiert eine Firmen-Zeile"""
    errors = []
    warnings = []
    
    # Required fields
    for field in COMPANY_REQUIRED_FIELDS:
        if not row.get(field) or pd.isna(row.get(field)):
            errors.append(f"Zeile {index}: Pflichtfeld '{field}' fehlt")
    
    # Country validation
    if row.get("country") and row["country"] not in ["DE", "NL"]:
        errors.append(f"Zeile {index}: 'country' muss 'DE' oder 'NL' sein")
    
    # Lat/Lon warnings
    if not row.get("lat") or not row.get("lon"):
        warnings.append(f"Zeile {index}: GPS-Koordinaten fehlen (Geocoding wird empfohlen)")
    
    return ValidationResult(
        valid=len(errors) == 0,
        errors=errors,
        warnings=warnings
    )

def validate_event_row(row: dict, index: int) -> ValidationResult:
    """Validiert eine Event-Zeile"""
    errors = []
    warnings = []
    
    # Required fields
    for field in EVENT_REQUIRED_FIELDS:
        if not row.get(field) or pd.isna(row.get(field)):
            errors.append(f"Zeile {index}: Pflichtfeld '{field}' fehlt")
    
    # Date validation
    if row.get("date"):
        try:
            pd.to_datetime(row["date"])
        except:
            errors.append(f"Zeile {index}: 'date' hat ungültiges Format (erwarte YYYY-MM-DD)")
    
    # Stakeholders validation (JSON-String)
    if row.get("stakeholders"):
        try:
            if isinstance(row["stakeholders"], str):
                json.loads(row["stakeholders"])
        except:
            errors.append(f"Zeile {index}: 'stakeholders' muss JSON-Array sein (z.B. [\"citizen\",\"business\"])")
    
    return ValidationResult(
        valid=len(errors) == 0,
        errors=errors,
        warnings=warnings
    )

# --- Upload Handlers ---

@router.post("/companies", response_model=UploadResponse)
async def upload_companies(
    file: UploadFile = File(...),
    background_tasks: BackgroundTasks = None
):
    """
    Unternehmen hochladen (CSV oder Excel)
    
    **Erforderliche Spalten:**
    - name: Firmenname
    - sector: Branche (z.B. "Cleantech", "Handwerk")
    - location: Standort (Stadt)
    - country: Land (DE oder NL)
    
    **Optionale Spalten:**
    - seeking: Sucht (komma-separiert, z.B. "Partner,Investoren")
    - offering: Bietet (komma-separiert)
    - lat, lon: GPS-Koordinaten
    - website, email, phone
    """
    
    # File type check
    if not (file.filename.endswith('.csv') or file.filename.endswith(('.xlsx', '.xls'))):
        raise HTTPException(400, "Nur CSV oder Excel-Dateien erlaubt")
    
    try:
        contents = await file.read()
        
        # Parse file
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_excel(io.BytesIO(contents))
        
        # Validate
        all_errors = []
        all_warnings = []
        valid_rows = []
        
        for idx, row in df.iterrows():
            row_dict = row.to_dict()
            validation = validate_company_row(row_dict, idx + 2)  # +2 wegen Header + 0-index
            
            if validation.valid:
                # Transform row
                company = {
                    "id": f"upload_{datetime.now().timestamp()}_{idx}",
                    "name": row_dict["name"],
                    "sector": row_dict["sector"],
                    "location": row_dict["location"],
                    "country": row_dict["country"],
                    "seeking": row_dict.get("seeking", "").split(",") if row_dict.get("seeking") else [],
                    "offering": row_dict.get("offering", "").split(",") if row_dict.get("offering") else [],
                    "lat": float(row_dict["lat"]) if row_dict.get("lat") and not pd.isna(row_dict["lat"]) else None,
                    "lon": float(row_dict["lon"]) if row_dict.get("lon") and not pd.isna(row_dict["lon"]) else None,
                    "website": row_dict.get("website"),
                    "email": row_dict.get("email"),
                    "phone": row_dict.get("phone"),
                    "uploaded_at": datetime.now().isoformat()
                }
                valid_rows.append(company)
            
            all_errors.extend(validation.errors)
            all_warnings.extend(validation.warnings)
        
        # Save to file (in production: DB)
        if valid_rows:
            # Load existing
            try:
                with open("data/companies.json", "r", encoding="utf-8") as f:
                    existing = json.load(f)
            except:
                existing = []
            
            # Append & save
            existing.extend(valid_rows)
            with open("data/companies.json", "w", encoding="utf-8") as f:
                json.dump(existing, f, ensure_ascii=False, indent=2)
        
        return UploadResponse(
            success=len(valid_rows) > 0,
            message=f"{len(valid_rows)} Unternehmen erfolgreich importiert" if valid_rows else "Keine gültigen Einträge",
            inserted=len(valid_rows),
            errors=all_errors[:10],  # Limit for response size
            preview=valid_rows[:5]
        )
    
    except Exception as e:
        raise HTTPException(500, f"Upload-Fehler: {str(e)}")


@router.post("/events", response_model=UploadResponse)
async def upload_events(
    file: UploadFile = File(...),
):
    """
    Events hochladen (CSV oder Excel)
    
    **Erforderliche Spalten:**
    - title: Event-Titel
    - date: Datum (YYYY-MM-DD)
    - location: Ort
    - category: Kategorie (z.B. "Networking", "Conference")
    
    **Optionale Spalten:**
    - stakeholders: JSON-Array als String (z.B. '["citizen","business"]')
    - lang: Sprache (de/nl)
    - description, url
    """
    
    if not (file.filename.endswith('.csv') or file.filename.endswith(('.xlsx', '.xls'))):
        raise HTTPException(400, "Nur CSV oder Excel-Dateien erlaubt")
    
    try:
        contents = await file.read()
        
        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.BytesIO(contents))
        else:
            df = pd.read_excel(io.BytesIO(contents))
        
        all_errors = []
        valid_rows = []
        
        for idx, row in df.iterrows():
            row_dict = row.to_dict()
            validation = validate_event_row(row_dict, idx + 2)
            
            if validation.valid:
                # Parse stakeholders
                stakeholders = []
                if row_dict.get("stakeholders"):
                    try:
                        if isinstance(row_dict["stakeholders"], str):
                            stakeholders = json.loads(row_dict["stakeholders"])
                        else:
                            stakeholders = ["all"]
                    except:
                        stakeholders = ["all"]
                else:
                    stakeholders = ["all"]
                
                event = {
                    "id": f"upload_{datetime.now().timestamp()}_{idx}",
                    "title": row_dict["title"],
                    "date": pd.to_datetime(row_dict["date"]).strftime("%Y-%m-%d"),
                    "location": row_dict["location"],
                    "category": row_dict["category"],
                    "stakeholders": stakeholders,
                    "lang": row_dict.get("lang", "de"),
                    "description": row_dict.get("description"),
                    "url": row_dict.get("url"),
                    "uploaded_at": datetime.now().isoformat()
                }
                valid_rows.append(event)
            
            all_errors.extend(validation.errors)
        
        if valid_rows:
            try:
                with open("data/events.json", "r", encoding="utf-8") as f:
                    existing = json.load(f)
            except:
                existing = []
            
            existing.extend(valid_rows)
            with open("data/events.json", "w", encoding="utf-8") as f:
                json.dump(existing, f, ensure_ascii=False, indent=2)
        
        return UploadResponse(
            success=len(valid_rows) > 0,
            message=f"{len(valid_rows)} Events erfolgreich importiert",
            inserted=len(valid_rows),
            errors=all_errors[:10],
            preview=valid_rows[:5]
        )
    
    except Exception as e:
        raise HTTPException(500, f"Upload-Fehler: {str(e)}")


@router.get("/template/companies")
async def download_company_template():
    """CSV-Template für Firmen-Upload herunterladen"""
    template = pd.DataFrame([
        {
            "name": "Beispiel GmbH",
            "sector": "Cleantech",
            "location": "Kleve",
            "country": "DE",
            "seeking": "Partner,Investoren",
            "offering": "H2-Technologie,Beratung",
            "lat": 51.7893,
            "lon": 6.1381,
            "website": "https://example.com",
            "email": "info@example.com",
            "phone": "+49 2821 12345"
        }
    ])
    
    csv_buffer = io.StringIO()
    template.to_csv(csv_buffer, index=False)
    
    return JSONResponse(
        content={"csv": csv_buffer.getvalue()},
        headers={
            "Content-Disposition": "attachment; filename=kean_companies_template.csv"
        }
    )


@router.get("/template/events")
async def download_event_template():
    """CSV-Template für Event-Upload herunterladen"""
    template = pd.DataFrame([
        {
            "title": "KEAN Netzwerktreffen",
            "date": "2025-11-15",
            "location": "Emmerich, Rathaus",
            "category": "Networking",
            "stakeholders": '["business","government"]',
            "lang": "de",
            "description": "Grenzüberschreitendes Business-Networking",
            "url": "https://kean.example/events/1"
        }
    ])
    
    csv_buffer = io.StringIO()
    template.to_csv(csv_buffer, index=False)
    
    return JSONResponse(
        content={"csv": csv_buffer.getvalue()},
        headers={
            "Content-Disposition": "attachment; filename=kean_events_template.csv"
        }
    )


