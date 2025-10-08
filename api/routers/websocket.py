"""
WebSocket Livefeed Router – 24/7 Space-Scan
Echtzeit-Updates für neue Events, Unternehmen, Projekte
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from typing import List, Set
import json
import asyncio
from datetime import datetime
import random

router = APIRouter()

# --- Connection Manager ---
class ConnectionManager:
    def __init__(self):
        self.active_connections: Set[WebSocket] = set()
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.add(websocket)
        print(f"✅ Client connected. Total: {len(self.active_connections)}")
    
    def disconnect(self, websocket: WebSocket):
        self.active_connections.discard(websocket)
        print(f"❌ Client disconnected. Total: {len(self.active_connections)}")
    
    async def broadcast(self, message: dict):
        """Sendet Nachricht an alle verbundenen Clients"""
        dead_connections = set()
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                dead_connections.add(connection)
        
        # Cleanup
        for conn in dead_connections:
            self.disconnect(conn)

manager = ConnectionManager()

# --- Message Types ---
class LiveMessage:
    @staticmethod
    def new_company(company: dict):
        return {
            "type": "new_company",
            "timestamp": datetime.now().isoformat(),
            "data": company,
            "message_de": f"🏢 Neues Unternehmen: {company['name']} ({company['location']})",
            "message_nl": f"🏢 Nieuw bedrijf: {company['name']} ({company['location']})"
        }
    
    @staticmethod
    def new_event(event: dict):
        return {
            "type": "new_event",
            "timestamp": datetime.now().isoformat(),
            "data": event,
            "message_de": f"📅 Neues Event: {event['title']} am {event['date']}",
            "message_nl": f"📅 Nieuw evenement: {event['title']} op {event['date']}"
        }
    
    @staticmethod
    def new_project(project: dict):
        return {
            "type": "new_project",
            "timestamp": datetime.now().isoformat(),
            "data": project,
            "message_de": f"🚀 Neues Projekt: {project['title']} (€{project.get('budget', '?')})",
            "message_nl": f"🚀 Nieuw project: {project['title']} (€{project.get('budget', '?')})"
        }
    
    @staticmethod
    def system_update(message_de: str, message_nl: str):
        return {
            "type": "system",
            "timestamp": datetime.now().isoformat(),
            "message_de": f"ℹ️ {message_de}",
            "message_nl": f"ℹ️ {message_nl}"
        }
    
    @staticmethod
    def heartbeat():
        return {
            "type": "heartbeat",
            "timestamp": datetime.now().isoformat(),
            "connections": len(manager.active_connections)
        }

# --- WebSocket Endpoint ---
@router.websocket("/ws/live")
async def websocket_livefeed(websocket: WebSocket):
    """
    WebSocket-Endpoint für Livefeed
    
    Sendet:
    - new_company: Neues Unternehmen registriert
    - new_event: Neues Event angelegt
    - new_project: Neues Projekt gestartet
    - system: System-Updates
    - heartbeat: Alle 30s zur Verbindungsprüfung
    """
    await manager.connect(websocket)
    
    # Welcome message
    await websocket.send_json(
        LiveMessage.system_update(
            "Verbunden mit KEAN Livefeed 🚀",
            "Verbonden met KEAN Livefeed 🚀"
        )
    )
    
    try:
        while True:
            # Wait for client messages (keep-alive)
            data = await websocket.receive_text()
            
            # Client kann ping senden
            if data == "ping":
                await websocket.send_json({"type": "pong"})
    
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# --- Background Task: Demo Data Generator ---
async def demo_data_generator():
    """
    Generiert Demo-Updates alle 10-30 Sekunden
    (In Production: durch echte DB-Events/Webhooks ersetzen)
    """
    
    demo_companies = [
        {"name": "GreenTech Innovations", "location": "Nijmegen", "sector": "Cleantech"},
        {"name": "Rhine Logistics Pro", "location": "Emmerich", "sector": "Logistik"},
        {"name": "Ambacht Meister", "location": "Arnhem", "sector": "Handwerk"},
    ]
    
    demo_events = [
        {"title": "H2-Summit Niederrhein", "date": "2025-12-10", "location": "Kleve"},
        {"title": "Circular Economy Masterclass", "date": "2025-11-20", "location": "Nijmegen"},
        {"title": "Grenzüberschreitendes Gründer-Café", "date": "2025-10-25", "location": "Emmerich"},
    ]
    
    demo_projects = [
        {"title": "Radschnellweg Kleve-Nijmegen", "budget": "5M", "quadrant": "Mobilität"},
        {"title": "Wärmenetz Emmerich-Arnhem", "budget": "8M", "quadrant": "Energie"},
    ]
    
    while True:
        await asyncio.sleep(random.randint(10, 30))
        
        # Random event
        event_type = random.choice(["company", "event", "project", "system"])
        
        if event_type == "company":
            company = random.choice(demo_companies)
            await manager.broadcast(LiveMessage.new_company(company))
        
        elif event_type == "event":
            event = random.choice(demo_events)
            await manager.broadcast(LiveMessage.new_event(event))
        
        elif event_type == "project":
            project = random.choice(demo_projects)
            await manager.broadcast(LiveMessage.new_project(project))
        
        elif event_type == "system":
            updates = [
                ("Neue Förderprogramme verfügbar", "Nieuwe subsidieprogramma's beschikbaar"),
                ("System-Update erfolgreich", "Systeem-update succesvol"),
                ("Open Data aktualisiert", "Open Data bijgewerkt"),
            ]
            msg_de, msg_nl = random.choice(updates)
            await manager.broadcast(LiveMessage.system_update(msg_de, msg_nl))

# --- Heartbeat Task ---
async def heartbeat_task():
    """Sendet alle 30s Heartbeat"""
    while True:
        await asyncio.sleep(30)
        await manager.broadcast(LiveMessage.heartbeat())

# --- Startup Event (im main.py registrieren) ---
async def start_background_tasks():
    """Diese Funktion im main.py auf @app.on_event("startup") aufrufen"""
    asyncio.create_task(demo_data_generator())
    asyncio.create_task(heartbeat_task())

# --- Utility: Broadcast von außen ---
async def broadcast_new_company(company: dict):
    """Kann von Upload-Router aufgerufen werden"""
    await manager.broadcast(LiveMessage.new_company(company))

async def broadcast_new_event(event: dict):
    """Kann von Upload-Router aufgerufen werden"""
    await manager.broadcast(LiveMessage.new_event(event))


