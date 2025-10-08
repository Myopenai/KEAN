"""
Partner-Upload Widget
CSV/Excel-Upload für Unternehmen & Events
"""
import streamlit as st
import requests
import pandas as pd
from io import BytesIO

API_URL = "http://localhost:8000"

def render_upload_widget():
    """Rendert Upload-Interface"""
    st.subheader("📤 Partner-Upload")
    
    st.markdown("""
    Lade Unternehmen oder Events als **CSV** oder **Excel** hoch.  
    Lade zuerst ein Template herunter, fülle es aus und lade es hoch.
    """)
    
    # Tabs für Companies & Events
    tab1, tab2 = st.tabs(["🏢 Unternehmen", "📅 Events"])
    
    with tab1:
        render_company_upload()
    
    with tab2:
        render_event_upload()

def render_company_upload():
    """Upload für Unternehmen"""
    st.markdown("### Unternehmen hochladen")
    
    # Template Download
    col1, col2 = st.columns([3, 1])
    
    with col1:
        st.info("📥 **Schritt 1:** Template herunterladen")
    
    with col2:
        if st.button("Template laden", key="company_template"):
            try:
                response = requests.get(f"{API_URL}/upload/template/companies")
                if response.status_code == 200:
                    csv_data = response.json()["csv"]
                    st.download_button(
                        "💾 Download CSV",
                        data=csv_data,
                        file_name="kean_companies_template.csv",
                        mime="text/csv"
                    )
            except Exception as e:
                st.error(f"Fehler: {e}")
    
    # Upload
    st.markdown("---")
    st.info("📤 **Schritt 2:** Ausgefüllte Datei hochladen")
    
    uploaded_file = st.file_uploader(
        "CSV oder Excel auswählen",
        type=["csv", "xlsx", "xls"],
        key="company_upload"
    )
    
    if uploaded_file:
        # Preview
        try:
            if uploaded_file.name.endswith('.csv'):
                df = pd.read_csv(uploaded_file)
            else:
                df = pd.read_excel(uploaded_file)
            
            st.markdown("**📋 Vorschau:**")
            st.dataframe(df.head(5), use_container_width=True)
            st.caption(f"Gesamt: {len(df)} Zeilen")
            
            # Upload Button
            if st.button("✅ Jetzt hochladen", type="primary", key="submit_companies"):
                with st.spinner("Uploading..."):
                    # Reset file pointer
                    uploaded_file.seek(0)
                    
                    files = {"file": (uploaded_file.name, uploaded_file, uploaded_file.type)}
                    response = requests.post(f"{API_URL}/upload/companies", files=files)
                    
                    if response.status_code == 200:
                        result = response.json()
                        
                        if result["success"]:
                            st.success(f"✅ {result['message']}")
                            st.metric("Eingefügt", result["inserted"])
                            
                            if result.get("preview"):
                                with st.expander("Vorschau eingefügter Daten"):
                                    st.json(result["preview"])
                        else:
                            st.error("❌ Upload fehlgeschlagen")
                        
                        if result.get("errors"):
                            with st.expander("⚠️ Fehler anzeigen"):
                                for error in result["errors"]:
                                    st.warning(error)
                    else:
                        st.error(f"Fehler {response.status_code}: {response.text}")
        
        except Exception as e:
            st.error(f"Fehler beim Lesen der Datei: {e}")
    
    # Field Documentation
    with st.expander("📖 Feld-Dokumentation"):
        st.markdown("""
        **Pflichtfelder:**
        - `name`: Firmenname
        - `sector`: Branche (z.B. "Cleantech", "Handwerk", "Logistik")
        - `location`: Stadt/Ort
        - `country`: Land (`DE` oder `NL`)
        
        **Optionale Felder:**
        - `seeking`: Sucht (komma-getrennt, z.B. "Partner,Investoren")
        - `offering`: Bietet (komma-getrennt)
        - `lat`, `lon`: GPS-Koordinaten (Dezimalgrad)
        - `website`, `email`, `phone`: Kontakt
        """)

def render_event_upload():
    """Upload für Events"""
    st.markdown("### Events hochladen")
    
    # Template Download
    col1, col2 = st.columns([3, 1])
    
    with col1:
        st.info("📥 **Schritt 1:** Template herunterladen")
    
    with col2:
        if st.button("Template laden", key="event_template"):
            try:
                response = requests.get(f"{API_URL}/upload/template/events")
                if response.status_code == 200:
                    csv_data = response.json()["csv"]
                    st.download_button(
                        "💾 Download CSV",
                        data=csv_data,
                        file_name="kean_events_template.csv",
                        mime="text/csv"
                    )
            except Exception as e:
                st.error(f"Fehler: {e}")
    
    # Upload
    st.markdown("---")
    st.info("📤 **Schritt 2:** Ausgefüllte Datei hochladen")
    
    uploaded_file = st.file_uploader(
        "CSV oder Excel auswählen",
        type=["csv", "xlsx", "xls"],
        key="event_upload"
    )
    
    if uploaded_file:
        try:
            if uploaded_file.name.endswith('.csv'):
                df = pd.read_csv(uploaded_file)
            else:
                df = pd.read_excel(uploaded_file)
            
            st.markdown("**📋 Vorschau:**")
            st.dataframe(df.head(5), use_container_width=True)
            st.caption(f"Gesamt: {len(df)} Zeilen")
            
            if st.button("✅ Jetzt hochladen", type="primary", key="submit_events"):
                with st.spinner("Uploading..."):
                    uploaded_file.seek(0)
                    
                    files = {"file": (uploaded_file.name, uploaded_file, uploaded_file.type)}
                    response = requests.post(f"{API_URL}/upload/events", files=files)
                    
                    if response.status_code == 200:
                        result = response.json()
                        
                        if result["success"]:
                            st.success(f"✅ {result['message']}")
                            st.metric("Eingefügt", result["inserted"])
                            
                            if result.get("preview"):
                                with st.expander("Vorschau eingefügter Daten"):
                                    st.json(result["preview"])
                        else:
                            st.error("❌ Upload fehlgeschlagen")
                        
                        if result.get("errors"):
                            with st.expander("⚠️ Fehler anzeigen"):
                                for error in result["errors"]:
                                    st.warning(error)
                    else:
                        st.error(f"Fehler {response.status_code}: {response.text}")
        
        except Exception as e:
            st.error(f"Fehler beim Lesen der Datei: {e}")
    
    # Field Documentation
    with st.expander("📖 Feld-Dokumentation"):
        st.markdown("""
        **Pflichtfelder:**
        - `title`: Event-Titel
        - `date`: Datum im Format `YYYY-MM-DD` (z.B. 2025-11-15)
        - `location`: Ort (z.B. "Emmerich, Rathaus")
        - `category`: Kategorie (z.B. "Networking", "Conference", "Workshop")
        
        **Optionale Felder:**
        - `stakeholders`: JSON-Array als String (z.B. `["citizen","business"]`)
        - `lang`: Sprache (`de` oder `nl`)
        - `description`: Beschreibung
        - `url`: Link zur Event-Website
        """)


