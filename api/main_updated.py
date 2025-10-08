"""
KEAN FastAPI Backend – UPDATED mit Upload & WebSocket
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routers import companies, events, geo, chat, upload, websocket
import asyncio

app = FastAPI(
    title="KEAN API",
    description="Grenzüberschreitende Regionalplattform – Kleve · Emmerich · Arnhem · Nijmegen",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In Production: spezifische Domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(companies.router)
app.include_router(events.router)
app.include_router(geo.router)
app.include_router(chat.router)
app.include_router(upload.router)  # NEU: Partner-Upload
app.include_router(websocket.router)  # NEU: WebSocket Livefeed

@app.get("/")
def root():
    return {
        "service": "KEAN API",
        "version": "2.0.0",
        "docs": "/docs",
        "features": [
            "Unternehmen & Events",
            "Geo-Routing (nächste Events/Dienste)",
            "Chatbot (GPT-4 + FAQ-Fallback)",
            "Partner-Upload (CSV/Excel)",
            "WebSocket Livefeed (24/7 Space-Scan)"
        ]
    }

@app.get("/health")
def health():
    return {"status": "healthy", "timestamp": "2025-10-08"}

# Startup: WebSocket Background Tasks
@app.on_event("startup")
async def startup_event():
    """Startet WebSocket Livefeed & Heartbeat"""
    from api.routers.websocket import start_background_tasks
    await start_background_tasks()
    print("🚀 WebSocket Livefeed gestartet")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)


