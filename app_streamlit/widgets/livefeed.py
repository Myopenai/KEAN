"""
24/7 Space-Scan Livefeed Widget
WebSocket-Integration für Echtzeit-Updates
"""
import streamlit as st
import asyncio
import websockets
import json
from datetime import datetime
from typing import List, Dict
import threading
import time

class LivefeedManager:
    """Verwaltet WebSocket-Verbindung und Message-Queue"""
    
    def __init__(self, ws_url: str = "ws://localhost:8000/ws/live"):
        self.ws_url = ws_url
        self.messages: List[Dict] = []
        self.max_messages = 50
        self.is_running = False
        self.thread = None
    
    def start(self):
        """Startet WebSocket-Listener in Background-Thread"""
        if not self.is_running:
            self.is_running = True
            self.thread = threading.Thread(target=self._run_websocket, daemon=True)
            self.thread.start()
    
    def stop(self):
        """Stoppt WebSocket-Listener"""
        self.is_running = False
    
    def _run_websocket(self):
        """Background-Task für WebSocket"""
        asyncio.run(self._websocket_listener())
    
    async def _websocket_listener(self):
        """Async WebSocket Listener"""
        while self.is_running:
            try:
                async with websockets.connect(self.ws_url) as websocket:
                    # Heartbeat senden
                    async def send_heartbeat():
                        while self.is_running:
                            await asyncio.sleep(25)
                            await websocket.send("ping")
                    
                    asyncio.create_task(send_heartbeat())
                    
                    # Empfangen
                    while self.is_running:
                        message = await websocket.recv()
                        data = json.loads(message)
                        
                        # Add to queue (FIFO)
                        self.messages.insert(0, data)
                        if len(self.messages) > self.max_messages:
                            self.messages.pop()
            
            except Exception as e:
                print(f"WebSocket Fehler: {e}")
                await asyncio.sleep(5)  # Retry
    
    def get_messages(self) -> List[Dict]:
        """Gibt aktuelle Messages zurück"""
        return self.messages

# Global Manager
if 'livefeed_manager' not in st.session_state:
    st.session_state.livefeed_manager = LivefeedManager()

def render_livefeed_widget():
    """Rendert Livefeed Widget mit Auto-Refresh"""
    st.subheader("🛸 24/7 Space-Scan – Live")
    
    # Start/Stop Controls
    col1, col2, col3 = st.columns([1, 1, 3])
    
    with col1:
        if st.button("▶️ Start" if not st.session_state.livefeed_manager.is_running else "⏸️ Stop"):
            if st.session_state.livefeed_manager.is_running:
                st.session_state.livefeed_manager.stop()
            else:
                st.session_state.livefeed_manager.start()
            st.rerun()
    
    with col2:
        auto_refresh = st.checkbox("Auto-Refresh", value=True, key="livefeed_refresh")
    
    with col3:
        st.caption(f"Status: {'🟢 AKTIV' if st.session_state.livefeed_manager.is_running else '🔴 PAUSIERT'}")
    
    # Messages
    messages = st.session_state.livefeed_manager.get_messages()
    
    if not messages:
        st.info("⏳ Warte auf erste Nachricht... (kann bis zu 30s dauern)")
    else:
        # Ticker-Style
        st.markdown("---")
        for msg in messages[:15]:  # Zeige nur letzte 15
            render_message(msg)
    
    # Auto-Refresh (alle 2s)
    if auto_refresh and st.session_state.livefeed_manager.is_running:
        time.sleep(2)
        st.rerun()

def render_message(msg: Dict):
    """Rendert einzelne Livefeed-Nachricht"""
    msg_type = msg.get("type", "unknown")
    timestamp = datetime.fromisoformat(msg["timestamp"]).strftime("%H:%M:%S")
    
    # Icon & Color
    icons = {
        "new_company": "🏢",
        "new_event": "📅",
        "new_project": "🚀",
        "system": "ℹ️",
        "heartbeat": "💓"
    }
    colors = {
        "new_company": "#10b981",
        "new_event": "#3b82f6",
        "new_project": "#8b5cf6",
        "system": "#f59e0b",
        "heartbeat": "#6b7280"
    }
    
    icon = icons.get(msg_type, "📡")
    color = colors.get(msg_type, "#64748b")
    
    # Skip heartbeat in UI (nur für Debug)
    if msg_type == "heartbeat":
        return
    
    # Message-Container
    with st.container():
        col1, col2 = st.columns([1, 10])
        
        with col1:
            st.markdown(f"<div style='font-size: 2rem'>{icon}</div>", unsafe_allow_html=True)
        
        with col2:
            # Sprache (verwende DE wenn vorhanden)
            lang = st.session_state.get("lang", "de")
            message_text = msg.get(f"message_{lang}", msg.get("message_de", "Update"))
            
            st.markdown(
                f"""
                <div style='border-left: 4px solid {color}; padding-left: 12px; margin-bottom: 16px;'>
                    <div style='color: {color}; font-weight: 600; font-size: 0.95rem;'>
                        {message_text}
                    </div>
                    <div style='color: #64748b; font-size: 0.75rem; margin-top: 4px;'>
                        {timestamp}
                    </div>
                </div>
                """,
                unsafe_allow_html=True
            )

def render_livefeed_stats():
    """Zeigt Livefeed-Statistiken"""
    manager = st.session_state.livefeed_manager
    messages = manager.get_messages()
    
    if not messages:
        return
    
    # Count by type
    type_counts = {}
    for msg in messages:
        msg_type = msg.get("type", "unknown")
        type_counts[msg_type] = type_counts.get(msg_type, 0) + 1
    
    # Display
    st.markdown("### 📊 Livefeed-Statistiken")
    cols = st.columns(len(type_counts))
    
    labels = {
        "new_company": "Unternehmen",
        "new_event": "Events",
        "new_project": "Projekte",
        "system": "System-Updates"
    }
    
    for idx, (msg_type, count) in enumerate(type_counts.items()):
        if msg_type != "heartbeat":
            with cols[idx]:
                st.metric(labels.get(msg_type, msg_type), count)


