"""
KEAN Spaceship UI – ENHANCED VERSION
Mit Kalender, Livefeed, Upload
"""
import streamlit as st
import requests
from widgets.calendar import render_calendar_widget
from widgets.livefeed import render_livefeed_widget, render_livefeed_stats
from widgets.upload import render_upload_widget

# Page Config
st.set_page_config(
    page_title="KEAN Spaceship",
    page_icon="🛸",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Load Custom CSS
try:
    with open("app_streamlit/spaceship.css") as f:
        st.markdown(f"<style>{f.read()}</style>", unsafe_allow_html=True)
except:
    pass

# Sidebar: Language & Nav
with st.sidebar:
    st.markdown("# 🛸 KEAN Spaceship")
    st.markdown("**Regionalplattform der Zukunft**")
    st.markdown("---")
    
    lang = st.radio("Sprache / Taal", ["🇩🇪 Deutsch", "🇳🇱 Nederlands"], key="lang_select")
    st.session_state.lang = "de" if "Deutsch" in lang else "nl"
    
    st.markdown("---")
    st.markdown("### Navigation")
    page = st.radio(
        "Bereich wählen:",
        [
            "🏠 Overview",
            "🔍 Search",
            "🗺️ Geo-Routing",
            "💬 Chatbot",
            "📅 Kalender",
            "🛸 Livefeed",
            "📤 Upload",
            "🔧 API Docs"
        ],
        key="nav"
    )
    
    st.markdown("---")
    st.caption("KEAN v2.0 – Enhanced Edition")

# Main Content
API_URL = "http://localhost:8000"

# --- OVERVIEW ---
if "Overview" in page:
    st.title("🌌 KEAN Spaceship – Command Center")
    
    col1, col2, col3 = st.columns(3)
    
    with col1:
        try:
            response = requests.get(f"{API_URL}/companies")
            companies_count = len(response.json()) if response.status_code == 200 else 0
        except:
            companies_count = 0
        st.metric("🏢 Unternehmen", companies_count)
    
    with col2:
        try:
            response = requests.get(f"{API_URL}/events")
            events_count = len(response.json()) if response.status_code == 200 else 0
        except:
            events_count = 0
        st.metric("📅 Events", events_count)
    
    with col3:
        try:
            response = requests.get(f"{API_URL}/health")
            status = "🟢 ONLINE" if response.status_code == 200 else "🔴 OFFLINE"
        except:
            status = "🔴 OFFLINE"
        st.metric("Status", status)
    
    st.markdown("---")
    
    # Livefeed Preview
    st.markdown("### 🛸 Livefeed – Letzte Updates")
    render_livefeed_widget()
    
    st.markdown("---")
    
    # Kalender Preview
    st.markdown("### 📅 Nächste Events")
    render_calendar_widget()

# --- SEARCH ---
elif "Search" in page:
    st.title("🔍 Erweiterte Suche")
    
    search_query = st.text_input("Suchbegriff", placeholder="z.B. Wasserstoff, Nijmegen, Cleantech")
    
    col1, col2 = st.columns(2)
    
    with col1:
        search_type = st.selectbox("Typ", ["Alle", "Unternehmen", "Events"])
    
    with col2:
        search_location = st.selectbox("Ort", ["Alle", "Kleve", "Emmerich", "Arnhem", "Nijmegen"])
    
    if st.button("🔍 Suchen", type="primary"):
        with st.spinner("Searching..."):
            # Search Companies
            if search_type in ["Alle", "Unternehmen"]:
                try:
                    response = requests.get(f"{API_URL}/companies")
                    if response.status_code == 200:
                        companies = response.json()
                        
                        # Filter
                        if search_query:
                            companies = [c for c in companies if search_query.lower() in str(c).lower()]
                        if search_location != "Alle":
                            companies = [c for c in companies if search_location.lower() in c.get("location", "").lower()]
                        
                        if companies:
                            st.markdown(f"### 🏢 Unternehmen ({len(companies)})")
                            for company in companies[:10]:
                                with st.expander(f"{company['name']} – {company['location']}"):
                                    st.write(f"**Sektor:** {company['sector']}")
                                    st.write(f"**Land:** {company['country']}")
                                    if company.get('seeking'):
                                        st.write(f"**Sucht:** {', '.join(company['seeking'])}")
                                    if company.get('offering'):
                                        st.write(f"**Bietet:** {', '.join(company['offering'])}")
                except Exception as e:
                    st.error(f"Fehler: {e}")
            
            # Search Events
            if search_type in ["Alle", "Events"]:
                try:
                    response = requests.get(f"{API_URL}/events")
                    if response.status_code == 200:
                        events = response.json()
                        
                        # Filter
                        if search_query:
                            events = [e for e in events if search_query.lower() in str(e).lower()]
                        if search_location != "Alle":
                            events = [e for e in events if search_location.lower() in e.get("location", "").lower()]
                        
                        if events:
                            st.markdown(f"### 📅 Events ({len(events)})")
                            for event in events[:10]:
                                with st.expander(f"{event['title']} – {event['date']}"):
                                    st.write(f"**Ort:** {event['location']}")
                                    st.write(f"**Kategorie:** {event['category']}")

# --- GEO ROUTING ---
elif "Geo" in page:
    st.title("🗺️ Geo-Routing")
    
    st.markdown("Finde die nächsten Events und Dienste in deiner Nähe")
    
    col1, col2 = st.columns(2)
    
    with col1:
        lat = st.number_input("Latitude", value=51.85, step=0.01)
    
    with col2:
        lon = st.number_input("Longitude", value=6.15, step=0.01)
    
    radius = st.slider("Radius (km)", 1, 50, 10)
    
    if st.button("🎯 Suchen", type="primary"):
        try:
            response = requests.get(f"{API_URL}/geo/nearest?lat={lat}&lon={lon}&radius={radius}&limit=10")
            if response.status_code == 200:
                results = response.json()
                
                st.markdown(f"### 📍 {len(results)} Ergebnisse")
                
                for item in results:
                    distance = item.get("distance", 0)
                    data = item.get("data", {})
                    
                    with st.expander(f"{data.get('name') or data.get('title')} – {distance:.1f} km"):
                        st.json(data)
        except Exception as e:
            st.error(f"Fehler: {e}")

# --- CHATBOT ---
elif "Chatbot" in page:
    st.title("💬 KEAN Chatbot")
    
    st.markdown("Stelle Fragen zur Region, Förderungen, Events...")
    
    if "chat_history" not in st.session_state:
        st.session_state.chat_history = []
    
    # Chat Input
    user_input = st.chat_input("Deine Frage...")
    
    if user_input:
        # Add to history
        st.session_state.chat_history.append({"role": "user", "content": user_input})
        
        # Call API
        try:
            response = requests.post(
                f"{API_URL}/chat",
                json={"message": user_input, "lang": st.session_state.lang}
            )
            
            if response.status_code == 200:
                result = response.json()
                bot_reply = result.get("reply", "Keine Antwort")
                st.session_state.chat_history.append({"role": "assistant", "content": bot_reply})
        except Exception as e:
            st.session_state.chat_history.append({"role": "assistant", "content": f"Fehler: {e}"})
    
    # Display Chat
    for msg in st.session_state.chat_history:
        with st.chat_message(msg["role"]):
            st.write(msg["content"])

# --- KALENDER ---
elif "Kalender" in page:
    st.title("📅 Event-Kalender")
    render_calendar_widget()

# --- LIVEFEED ---
elif "Livefeed" in page:
    st.title("🛸 24/7 Space-Scan – Livefeed")
    
    st.markdown("""
    Beobachte in Echtzeit, was in der KEAN-Region passiert:
    - Neue Unternehmen registrieren sich
    - Events werden angelegt
    - Projekte starten
    - System-Updates
    """)
    
    render_livefeed_stats()
    
    st.markdown("---")
    
    render_livefeed_widget()

# --- UPLOAD ---
elif "Upload" in page:
    st.title("📤 Partner-Upload")
    
    st.markdown("""
    **Für autorisierte Partner:**  
    Lade Unternehmen oder Events als CSV/Excel hoch.
    """)
    
    render_upload_widget()

# --- API DOCS ---
elif "API" in page:
    st.title("🔧 API-Dokumentation")
    
    st.markdown("""
    Die KEAN-API ist unter folgenden Endpoints erreichbar:
    
    **Interactive Docs:**
    - [Swagger UI](http://localhost:8000/docs) – Interaktive API-Dokumentation
    - [ReDoc](http://localhost:8000/redoc) – Alternative Dokumentation
    
    **Hauptendpoints:**
    - `GET /companies` – Alle Unternehmen
    - `GET /events` – Alle Events
    - `GET /geo/nearest` – Nächste Events/Dienste
    - `POST /chat` – Chatbot
    - `POST /upload/companies` – Unternehmen hochladen
    - `POST /upload/events` – Events hochladen
    - `WS /ws/live` – WebSocket Livefeed
    
    **Beispiel-Request (Python):**
    ```python
    import requests
    
    # Unternehmen suchen
    response = requests.get("http://localhost:8000/companies?sector=Cleantech")
    companies = response.json()
    
    # Nächste Events finden
    response = requests.get("http://localhost:8000/geo/nearest?lat=51.85&lon=6.15&radius=10")
    nearby = response.json()
    ```
    """)
    
    # Health Check
    st.markdown("---")
    st.markdown("### 🔍 API Health Check")
    
    if st.button("Test API"):
        try:
            response = requests.get(f"{API_URL}/health")
            if response.status_code == 200:
                st.success("✅ API ist online")
                st.json(response.json())
            else:
                st.error(f"❌ API-Fehler: {response.status_code}")
        except Exception as e:
            st.error(f"❌ Verbindung fehlgeschlagen: {e}")


