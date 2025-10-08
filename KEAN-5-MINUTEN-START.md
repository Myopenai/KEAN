# 🚀 KEAN Spaceship – In 5 Minuten starten

> **Für Anfänger:** Keine Programmierkenntnisse erforderlich!

---

## ✅ Voraussetzungen (einmalig installieren)

### **1. Python installieren** (falls noch nicht vorhanden)

#### **Windows:**
1. Gehe zu https://python.org/downloads
2. Klicke "Download Python 3.11"
3. Starte die Datei
4. ✅ **WICHTIG:** Hake an "Add Python to PATH"
5. Klicke "Install Now"

#### **Mac:**
```bash
# Terminal öffnen (Cmd+Space → "Terminal")
brew install python@3.11
```

#### **Linux:**
```bash
sudo apt install python3.11 python3.11-venv  # Ubuntu/Debian
# oder
sudo dnf install python3.11  # Fedora
```

### **2. Projekt herunterladen**

**Option A: Download als ZIP**
1. Gehe zu GitHub (Link von deinem Team erhalten)
2. Klicke "Code" → "Download ZIP"
3. Entpacke die Datei

**Option B: Git Clone**
```bash
git clone https://github.com/kean/spaceship.git
cd spaceship
```

---

## 🎯 Starten (3 einfache Befehle)

### **Windows:**

1. **Öffne PowerShell:**
   - Windows-Taste drücken
   - Tippe "PowerShell"
   - Enter

2. **Gehe ins Projekt-Verzeichnis:**
   ```powershell
   cd C:\Users\DeinName\Downloads\kean_spaceship
   ```

3. **Starte das System:**
   ```powershell
   .\start-kean-enhanced.bat
   ```

4. **Fertig!** 🎉
   - API: http://localhost:8000
   - UI: http://localhost:8501

---

### **Mac / Linux:**

1. **Öffne Terminal:**
   - Mac: Cmd+Space → "Terminal"
   - Linux: Ctrl+Alt+T

2. **Gehe ins Projekt-Verzeichnis:**
   ```bash
   cd ~/Downloads/kean_spaceship
   ```

3. **Mache Start-Skript ausführbar:**
   ```bash
   chmod +x start-kean-enhanced.sh
   ```

4. **Starte das System:**
   ```bash
   ./start-kean-enhanced.sh
   ```

5. **Fertig!** 🎉
   - API: http://localhost:8000
   - UI: http://localhost:8501

---

## 🎨 Was siehst du jetzt?

### **Automatisch öffnet sich:**

1. **Terminal/PowerShell:**
   ```
   🛸 KEAN Spaceship Enhanced – Startup Script
   ============================================
   
   ✅ Python 3 gefunden
   ✅ Virtual Environment bereit
   ✅ Dependencies bereits installiert
   ✅ API läuft (PID: 12345)
   
   🎨 Starte Streamlit UI...
      UI: http://localhost:8501
   
   📌 Drücke Ctrl+C zum Beenden
   ```

2. **Browser mit UI:**
   - Automatisch öffnet sich http://localhost:8501
   - Falls nicht: Manuell im Browser öffnen

---

## 🧭 Navigation in der UI

### **Sidebar (links):**

```
🛸 KEAN Spaceship

Sprache / Taal:
○ 🇩🇪 Deutsch
○ 🇳🇱 Nederlands

Navigation:
● 🏠 Overview
○ 🔍 Search
○ 🗺️ Geo-Routing
○ 💬 Chatbot
○ 📅 Kalender
○ 🛸 Livefeed
○ 📤 Upload
○ 🔧 API Docs
```

### **Hauptbereich (rechts):**

- **Dashboard** mit Metriken
- **Livefeed** (scrollt automatisch)
- **Kalender-Preview**

---

## 🎯 Die 3 Hauptfunktionen ausprobieren

### **1. Livefeed ansehen** 🛸

1. Klicke in Sidebar: **🛸 Livefeed**
2. Klicke: **▶️ Start**
3. Warte 10–30 Sekunden
4. 🎉 **Neue Nachrichten erscheinen automatisch!**

Beispiel-Nachricht:
```
🏢 Neues Unternehmen: GreenTech Innovations (Nijmegen)
14:30:45
```

### **2. Event-Kalender** 📅

1. Klicke in Sidebar: **📅 Kalender**
2. Wähle "Ansicht": **Monat**
3. Navigiere durch Monate (Dropdown)
4. Klicke: **📥 iCal**
5. Klicke: **💾 Download KEAN.ics**
6. 🎉 **Öffne Datei in Outlook/Google Calendar!**

### **3. Partner-Upload** 📤

1. Klicke in Sidebar: **📤 Upload**
2. Tab: **🏢 Unternehmen**
3. Klicke: **Template laden**
4. Klicke: **💾 Download CSV**
5. Öffne CSV in Excel
6. Füge dein Unternehmen hinzu:
   ```csv
   name,sector,location,country,seeking,offering,lat,lon
   Meine Firma,Cleantech,Kleve,DE,Partner,Beratung,51.79,6.14
   ```
7. Speichere Datei
8. Zurück zu UI: **Datei auswählen** → **✅ Jetzt hochladen**
9. 🎉 **Unternehmen wird importiert & erscheint im Livefeed!**

---

## 🔧 Häufige Probleme & Lösungen

### **Problem: "Python nicht gefunden"**

**Windows:**
```powershell
# Python-Installation prüfen
python --version

# Falls Fehler: Python erneut installieren mit "Add to PATH"
```

**Mac/Linux:**
```bash
# Python-Version prüfen
python3 --version

# Falls < 3.9: Aktualisieren
```

---

### **Problem: "API läuft nicht"**

**Prüfen:**
```bash
# In neuem Terminal/PowerShell:
curl http://localhost:8000/health

# Erwartete Antwort:
{"status":"healthy","timestamp":"2025-10-08"}
```

**Falls Fehler:**
1. Prüfe ob Port 8000 frei ist:
   ```bash
   # Windows:
   netstat -ano | findstr :8000
   
   # Mac/Linux:
   lsof -i :8000
   ```

2. Anderen Port nutzen:
   ```bash
   uvicorn api.main_updated:app --port 8001
   ```

---

### **Problem: "Streamlit lädt nicht"**

**Prüfen:**
1. Gehe manuell zu: http://localhost:8501
2. Falls nicht erreichbar:
   ```bash
   # Streamlit manuell starten
   streamlit run app_streamlit/app_enhanced.py --server.port 8502
   ```

---

### **Problem: "Livefeed zeigt nichts"**

**Lösung:**
1. Warte 30 Sekunden (erste Nachricht kann dauern)
2. Klicke **⏸️ Stop** → **▶️ Start**
3. Prüfe Browser-Console (F12) auf WebSocket-Fehler

---

## 📝 Tipps für fortgeschrittene Nutzer

### **GPT-4 Chatbot aktivieren:**

1. **OpenAI API-Key besorgen:**
   - Gehe zu https://platform.openai.com/api-keys
   - Erstelle neuen Key
   - Kopiere Key (beginnt mit `sk-...`)

2. **Key setzen:**

   **Windows:**
   ```powershell
   $env:OPENAI_API_KEY="sk-dein-key-hier"
   .\start-kean-enhanced.bat
   ```

   **Mac/Linux:**
   ```bash
   export OPENAI_API_KEY=sk-dein-key-hier
   ./start-kean-enhanced.sh
   ```

3. **Chatbot testen:**
   - UI → **💬 Chatbot**
   - Frage: "Welche Förderprogramme gibt es?"
   - 🎉 GPT-4 antwortet!

---

### **Demo-Daten neu generieren:**

```bash
# Aktiviere Virtual Environment
source .venv/bin/activate  # Mac/Linux
.venv\Scripts\activate     # Windows

# Generiere neue Daten
python scripts/seed_demo_data.py

# Restart API
```

---

### **Eigene Daten hinzufügen:**

#### **Manuell:**
1. Öffne `data/companies.json`
2. Füge hinzu:
   ```json
   {
     "id": "my_company",
     "name": "Meine Firma GmbH",
     "sector": "Cleantech",
     "location": "Kleve",
     "country": "DE",
     "seeking": ["Partner"],
     "offering": ["Beratung"],
     "lat": 51.7893,
     "lon": 6.1381
   }
   ```
3. Speichere Datei
4. Restart API

#### **Per Upload (empfohlen):**
- Siehe oben: **3. Partner-Upload**

---

## 🛑 Beenden

**Einfach:**
- Drücke `Ctrl+C` im Terminal/PowerShell
- Oder schließe Terminal-Fenster

**API & UI werden automatisch beendet.**

---

## 📞 Hilfe gebraucht?

### **Support-Kanäle:**
- 📧 **E-Mail:** support@kean.example
- 💬 **Chat:** (Link zum Support-Chat)
- 📖 **Docs:** [KEAN-SPACESHIP-ENHANCED-README.md](./KEAN-SPACESHIP-ENHANCED-README.md)

### **Community:**
- 🗨️ **Forum:** (Link zum Forum)
- 📱 **Telegram/WhatsApp:** (Link zur Gruppe)

---

## 🎓 Nächste Schritte

### **Für Anfänger:**
1. ✅ System starten (erledigt!)
2. 📚 Alle 7 UI-Seiten durchklicken
3. 🎮 Mit Demo-Daten spielen
4. 📤 Ersten Upload machen

### **Für Fortgeschrittene:**
1. 🔧 API-Docs ansehen: http://localhost:8000/docs
2. 💻 Eigene API-Calls machen (z.B. mit Postman)
3. 🎨 CSS anpassen (`app_streamlit/spaceship.css`)
4. 🚀 Production-Deployment vorbereiten

### **Für Profis:**
1. 🗄️ PostgreSQL statt JSON
2. 🔒 Authentifizierung (JWT)
3. 📊 Analytics-Integration (Plausible)
4. 🐳 Docker-Deployment

---

<div align="center">

## 🎉 Geschafft!

**Du hast KEAN Spaceship erfolgreich gestartet!**

[![Explore Features](https://img.shields.io/badge/Explore-Features-success?style=for-the-badge)](./KEAN-FEATURES-OVERVIEW.md)
[![Read Full Docs](https://img.shields.io/badge/Read-Full_Docs-blue?style=for-the-badge)](./KEAN-SPACESHIP-ENHANCED-README.md)

---

**Viel Spaß beim Erkunden der KEAN-Region! 🚀**

</div>


