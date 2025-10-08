# 🛸 KEAN Spaceship – Enhanced Edition

> **Komplette Full-Stack Regionalplattform** mit FastAPI, Streamlit, WebSocket-Livefeed, CSV-Upload & Event-Kalender

---

## 🎉 NEU in Enhanced Edition

### **1. Partner-Upload (CSV/Excel → API)** 📤
- Autorisierte Partner können Unternehmen & Events hochladen
- Validierung mit detailliertem Fehler-Feedback
- Templates zum Download
- Preview vor dem Import

### **2. Event-Kalender-Widget** 📅
- Monats-/Wochen-/Listen-Ansicht
- iCal-Export (.ics für Outlook/Google Calendar)
- Filter nach Stakeholder & Kategorie
- Interaktive Kalender-Navigation

### **3. WebSocket-Livefeed (24/7 Space-Scan)** 🛸
- Echtzeit-Updates über neue Unternehmen, Events, Projekte
- News-Ticker-Style mit Auto-Refresh
- Mehrsprachig (DE/NL)
- Live-Statistiken

---

## 📦 Projekt-Struktur

```
kean_spaceship/
├── api/
│   ├── main_updated.py          # FastAPI App (mit Upload & WebSocket)
│   └── routers/
│       ├── companies.py
│       ├── events.py
│       ├── geo.py
│       ├── chat.py
│       ├── upload.py            # ✨ NEU: CSV/Excel Upload
│       └── websocket.py         # ✨ NEU: Livefeed WebSocket
├── app_streamlit/
│   ├── app_enhanced.py          # ✨ UPDATED: Haupt-UI mit neuen Features
│   ├── spaceship.css
│   └── widgets/
│       ├── calendar.py          # ✨ NEU: Event-Kalender
│       ├── livefeed.py          # ✨ NEU: WebSocket-Integration
│       └── upload.py            # ✨ NEU: Upload-Interface
├── data/
│   ├── companies.json           # Demo-Daten (120 Unternehmen)
│   ├── events.json              # Demo-Daten (60 Events)
│   ├── faq_de.json
│   ├── faq_nl.json
│   └── region.geojson
├── requirements_enhanced.txt    # ✨ UPDATED: Dependencies
└── KEAN-SPACESHIP-ENHANCED-README.md  # Diese Datei
```

---

## 🚀 Installation & Start

### **1. Projekt-Setup**

```bash
# Verzeichnis erstellen
mkdir kean_spaceship && cd kean_spaceship

# Virtuelle Umgebung
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# Dependencies installieren
pip install -r requirements_enhanced.txt
```

### **2. FastAPI-Backend starten**

```bash
# Terminal 1: API starten
cd kean_spaceship
uvicorn api.main_updated:app --reload

# API läuft auf http://localhost:8000
# Swagger Docs: http://localhost:8000/docs
```

**Wichtig:** Nutze `main_updated.py` statt `main.py` für alle neuen Features!

### **3. Streamlit-UI starten**

```bash
# Terminal 2: UI starten
streamlit run app_streamlit/app_enhanced.py

# UI läuft auf http://localhost:8501
```

### **4. (Optional) GPT-4 Chatbot aktivieren**

```bash
# OpenAI API-Key setzen
export OPENAI_API_KEY=sk-...   # Windows: set OPENAI_API_KEY=...

# UI neu laden – Chat nutzt jetzt GPT-4
```

---

## 🎯 Features im Detail

### **📤 Partner-Upload**

#### **Unternehmen hochladen**

1. **Template herunterladen:**
   ```bash
   GET http://localhost:8000/upload/template/companies
   ```

2. **CSV ausfüllen:**
   ```csv
   name,sector,location,country,seeking,offering,lat,lon,website,email,phone
   GreenTech GmbH,Cleantech,Kleve,DE,"Partner,Investoren","H2-Technologie,Beratung",51.7893,6.1381,https://example.com,info@example.com,+49 2821 12345
   ```

3. **Hochladen:**
   - Streamlit UI: `📤 Upload` → `🏢 Unternehmen` → Datei auswählen → `✅ Jetzt hochladen`
   - API: `POST /upload/companies` mit File in Form-Data

#### **Events hochladen**

1. **Template herunterladen:**
   ```bash
   GET http://localhost:8000/upload/template/events
   ```

2. **CSV ausfüllen:**
   ```csv
   title,date,location,category,stakeholders,lang,description,url
   KEAN Netzwerktreffen,2025-11-15,"Emmerich, Rathaus",Networking,"[""business"",""government""]",de,Grenzüberschreitendes Business-Networking,https://kean.example/events/1
   ```

3. **Hochladen:**
   - Streamlit UI: `📤 Upload` → `📅 Events`
   - API: `POST /upload/events`

**Validierung:**
- Pflichtfelder werden geprüft
- Datum-Format validiert (YYYY-MM-DD)
- Country muss `DE` oder `NL` sein
- Fehler werden mit Zeilennummer angezeigt

---

### **📅 Event-Kalender**

**Features:**
- **3 Ansichten:** Monat, Woche, Liste
- **iCal-Export:** Download als `.ics` für Outlook/Google Calendar/Apple Kalender
- **Filter:** Nach Stakeholder (Bürger, Unternehmen, Verwaltung, etc.)
- **Navigation:** Monat auswählen, Vor/Zurück

**Verwendung in Streamlit:**
```python
from widgets.calendar import render_calendar_widget

render_calendar_widget()
```

**iCal-Export Beispiel:**
```bash
# In UI: Kalender → Monat wählen → "📥 iCal" → Download
# Datei: kean_events_2025-11.ics
```

---

### **🛸 WebSocket-Livefeed**

**Verbindung herstellen:**

```python
import asyncio
import websockets
import json

async def connect_livefeed():
    uri = "ws://localhost:8000/ws/live"
    async with websockets.connect(uri) as websocket:
        # Empfangen
        while True:
            message = await websocket.recv()
            data = json.loads(message)
            print(f"[{data['type']}] {data.get('message_de')}")

asyncio.run(connect_livefeed())
```

**Message-Typen:**

```json
{
  "type": "new_company",
  "timestamp": "2025-10-08T14:30:00",
  "data": {
    "name": "GreenTech Innovations",
    "location": "Nijmegen",
    "sector": "Cleantech"
  },
  "message_de": "🏢 Neues Unternehmen: GreenTech Innovations (Nijmegen)",
  "message_nl": "🏢 Nieuw bedrijf: GreenTech Innovations (Nijmegen)"
}
```

**Typen:**
- `new_company` – Neues Unternehmen
- `new_event` – Neues Event
- `new_project` – Neues Projekt
- `system` – System-Update
- `heartbeat` – Keep-Alive (alle 30s)

**Streamlit-Integration:**
```python
from widgets.livefeed import render_livefeed_widget

render_livefeed_widget()  # Auto-Refresh alle 2s
```

**Demo-Daten:**
- Livefeed sendet automatisch Demo-Updates alle 10-30 Sekunden
- In Production: Durch echte DB-Events/Webhooks ersetzen

---

## 🔧 API-Endpoints (Übersicht)

### **Unternehmen & Events**
- `GET /companies` – Alle Unternehmen
- `GET /companies?sector=Cleantech` – Filter nach Sektor
- `GET /events` – Alle Events
- `GET /events?stakeholder=citizen` – Filter nach Stakeholder

### **Geo-Routing**
- `GET /geo/nearest?lat=51.85&lon=6.15&radius=10` – Nächste Events/Dienste

### **Chatbot**
- `POST /chat` – Chatbot-Anfrage
  ```json
  {
    "message": "Welche Förderprogramme gibt es?",
    "lang": "de"
  }
  ```

### **Upload (NEU)**
- `POST /upload/companies` – Unternehmen hochladen (CSV/Excel)
- `POST /upload/events` – Events hochladen (CSV/Excel)
- `GET /upload/template/companies` – Template für Unternehmen
- `GET /upload/template/events` – Template für Events

### **WebSocket (NEU)**
- `WS /ws/live` – Livefeed-Verbindung

### **System**
- `GET /` – API-Info
- `GET /health` – Health-Check

**Interaktive Docs:**
- Swagger: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

---

## 📊 Demo-Daten

### **Unternehmen (120 Einträge)**
```json
{
  "id": "b1",
  "name": "EcoTech Kleve GmbH",
  "sector": "Cleantech",
  "location": "Kleve",
  "country": "DE",
  "seeking": ["NL Vertriebspartner", "Investoren"],
  "offering": ["H2-Speicherlösungen", "Beratung"],
  "lat": 51.7893,
  "lon": 6.1381
}
```

### **Events (60 Einträge)**
```json
{
  "id": "e1",
  "title": "KEAN Netzwerktreffen: Mobilität der Zukunft",
  "date": "2025-11-15",
  "location": "Emmerich, Rathaus",
  "category": "Networking",
  "stakeholders": ["business", "government", "citizen"],
  "lang": "de"
}
```

**Neue Demo-Daten generieren:**
```bash
python scripts/seed_demo_data.py
```

---

## 🎨 UI-Features

### **Streamlit Spaceship UI**

**Seiten:**
1. **🏠 Overview** – Dashboard mit Metriken, Livefeed-Preview, Kalender-Preview
2. **🔍 Search** – Erweiterte Suche (Unternehmen, Events, Filter)
3. **🗺️ Geo-Routing** – Nächste Events/Dienste finden
4. **💬 Chatbot** – GPT-4 oder FAQ-Fallback
5. **📅 Kalender** – Event-Kalender mit iCal-Export (NEU)
6. **🛸 Livefeed** – 24/7 Space-Scan mit WebSocket (NEU)
7. **📤 Upload** – Partner-Upload für CSV/Excel (NEU)
8. **🔧 API Docs** – API-Dokumentation & Health-Check

**Navigation:**
- Sidebar: Sprachumschaltung (DE/NL) + Seiten-Auswahl
- Responsive Design
- Futuristisches "Spaceship"-Theme (CSS)

---

## 🛠️ Entwicklung & Erweiterung

### **1. Neue Upload-Integration hinzufügen**

Beispiel: Nach Upload automatisch Livefeed broadcasten

```python
# In api/routers/upload.py

from api.routers.websocket import broadcast_new_company

@router.post("/companies")
async def upload_companies(file: UploadFile):
    # ... existing code ...
    
    # Nach erfolgreichem Upload:
    for company in valid_rows:
        await broadcast_new_company(company)
    
    return UploadResponse(...)
```

### **2. Kalender um Kategorien erweitern**

```python
# In app_streamlit/widgets/calendar.py

# Filter hinzufügen
category_filter = st.multiselect(
    "Kategorien", 
    ["Networking", "Conference", "Workshop", "Public Forum"]
)

# Events filtern
filtered_events = [
    e for e in events 
    if not category_filter or e['category'] in category_filter
]
```

### **3. Livefeed um Projekt-Updates erweitern**

```python
# In api/routers/websocket.py

class LiveMessage:
    @staticmethod
    def funding_approved(project: dict, amount: str):
        return {
            "type": "funding_approved",
            "timestamp": datetime.now().isoformat(),
            "data": project,
            "message_de": f"💰 Förderung bewilligt: {project['title']} ({amount})",
            "message_nl": f"💰 Subsidie goedgekeurd: {project['title']} ({amount})"
        }
```

---

## 🔐 Sicherheit & Production

### **Authentifizierung hinzufügen**

```python
# api/auth.py (neu erstellen)
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    # Token validieren (JWT, OAuth2, etc.)
    if token != "your-secret-token":
        raise HTTPException(403, "Invalid token")
    return token

# In upload.py verwenden:
@router.post("/companies")
async def upload_companies(
    file: UploadFile,
    token: str = Depends(verify_token)  # Protected
):
    # ...
```

### **Rate-Limiting**

```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@router.post("/upload/companies")
@limiter.limit("10/hour")  # Max 10 Uploads pro Stunde
async def upload_companies(...):
    # ...
```

### **CORS für Production**

```python
# In main_updated.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://kean.example",  # Nur eigene Domain
        "https://www.kean.example"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
```

---

## 📈 Performance-Optimierung

### **1. Database statt JSON**

```python
# Migration zu PostgreSQL
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

DATABASE_URL = "postgresql://user:pass@localhost/kean"
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)

# In routers dann:
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/companies")
def get_companies(db: Session = Depends(get_db)):
    return db.query(Company).all()
```

### **2. Caching mit Redis**

```python
import redis

redis_client = redis.Redis(host='localhost', port=6379, db=0)

@router.get("/companies")
def get_companies():
    # Check cache
    cached = redis_client.get("companies")
    if cached:
        return json.loads(cached)
    
    # Query DB
    companies = load_companies()
    
    # Save to cache (TTL 5 min)
    redis_client.setex("companies", 300, json.dumps(companies))
    
    return companies
```

### **3. Background-Jobs mit Celery**

```python
from celery import Celery

celery_app = Celery('kean', broker='redis://localhost:6379/0')

@celery_app.task
def process_upload(file_path: str):
    # Asynchron CSV verarbeiten
    df = pd.read_csv(file_path)
    # ... validation & insert ...
    return {"status": "done", "rows": len(df)}

# In upload.py:
@router.post("/companies")
async def upload_companies(file: UploadFile, background_tasks: BackgroundTasks):
    # Save file
    file_path = f"/tmp/{file.filename}"
    with open(file_path, "wb") as f:
        f.write(await file.read())
    
    # Queue background job
    process_upload.delay(file_path)
    
    return {"status": "processing"}
```

---

## 🧪 Testing

### **API-Tests**

```python
# tests/test_upload.py
from fastapi.testclient import TestClient
from api.main_updated import app

client = TestClient(app)

def test_upload_companies():
    files = {
        "file": ("test.csv", b"name,sector,location,country\nTest GmbH,Cleantech,Kleve,DE", "text/csv")
    }
    response = client.post("/upload/companies", files=files)
    assert response.status_code == 200
    assert response.json()["success"] == True

def test_websocket_connection():
    with client.websocket_connect("/ws/live") as websocket:
        data = websocket.receive_json()
        assert data["type"] == "system"
```

### **Tests ausführen**

```bash
pytest tests/ -v
```

---

## 🌐 Deployment

### **Docker-Setup**

```dockerfile
# Dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements_enhanced.txt .
RUN pip install --no-cache-dir -r requirements_enhanced.txt

COPY . .

EXPOSE 8000
CMD ["uvicorn", "api.main_updated:app", "--host", "0.0.0.0", "--port", "8000"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    volumes:
      - ./data:/app/data
  
  ui:
    image: python:3.11-slim
    working_dir: /app
    command: bash -c "pip install streamlit && streamlit run app_streamlit/app_enhanced.py"
    ports:
      - "8501:8501"
    volumes:
      - .:/app
    depends_on:
      - api
```

**Starten:**
```bash
docker-compose up
```

---

## 📚 Ressourcen

- **FastAPI Docs:** https://fastapi.tiangolo.com
- **Streamlit Docs:** https://docs.streamlit.io
- **WebSockets:** https://websockets.readthedocs.io
- **Pandas:** https://pandas.pydata.org

---

## 🤝 Mitwirken

1. Fork erstellen
2. Feature-Branch: `git checkout -b feature/amazing-feature`
3. Commit: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Pull Request öffnen

---

## 📜 Lizenz

MIT License – Open Source

---

## 📞 Support

**Fragen? Probleme?**
- GitHub Issues: (Repository-Link)
- E-Mail: info@kean.example
- Forum: (Link)

---

<div align="center">

**🛸 KEAN Spaceship – Die Zukunft ist jetzt.**

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com)
[![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white)](https://streamlit.io)
[![Python](https://img.shields.io/badge/python-3.11+-blue.svg?style=for-the-badge&logo=python&logoColor=white)](https://python.org)

**[Demo starten](#-installation--start)** · **[Docs lesen](#-api-endpoints-übersicht)** · **[Contribute](#-mitwirken)**

</div>


