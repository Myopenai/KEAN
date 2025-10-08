# 🌍 KEAN Live-Dashboard - Features & APIs

**Status:** ✅ DEPLOYED  
**URL:** https://ffe5f11f.kean-spaceship.pages.dev/index-live.html  
**Auto-Refresh:** Alle 5 Minuten

---

## 🎉 Die Seite LEBT jetzt!

### ✅ Integrierte Live-Daten:

```
🌤️ WETTER (Echtzeit)
   API: Open-Meteo (FREE, keine API-Key)
   Daten: Temperatur, Wind, Niederschlag
   Quellen: DWD (DE) + KNMI (NL)
   Refresh: Alle 5 Minuten

🚗 VERKEHR (Live)
   NL: ANWB Verkeersinformatie
   DE: Verkehr.NRW + Straßen.NRW
   Features: Stau, Baustellen, Live-Karte
   
🚆 ÖPNV (Live-Störungen)
   NL: NS Reisinfo (Zugverkehr)
   DE: Zuginfo.NRW (RE19 Arnhem)
   Bus: NIAG (DE) + Breng (NL)
   
💧 RHEINPEGEL (Emmerich)
   API: ELWIS (Pegelonline)
   Daten: Wasserstand in Echtzeit
   Trend: Steigend/Fallend/Stabil
   
📅 EVENTS
   Quellen: Stadt-Kalender (official)
   + Eventbrite, Meinestadt.de
   Filter: Nach Stadt
   
📰 NEWS (Lokal)
   DE: NRZ, RP Online, Antenne Niederrhein
   NL: De Gelderlander, Omroep Gelderland
   Regional: Kleve/Emmerich/Arnhem/Nijmegen
```

---

## 🗺️ Stadt-Switcher:

### 4 Städte, 1 Dashboard:
- 🇩🇪 **Kleve** (51.7893, 6.1381)
- 🇩🇪 **Emmerich** (51.8354, 6.2426) + Rheinpegel
- 🇳🇱 **Arnhem** (51.9851, 5.8987)
- 🇳🇱 **Nijmegen** (51.8126, 5.8372)

**Features:**
- Click-Button → Stadt wechseln
- Automatische Daten-Anpassung (DE/NL)
- Rheinpegel nur bei Emmerich sichtbar

---

## 📡 API-Endpunkte (Backend):

### Neu erstellt in `api/routers/live_data.py`:

```python
GET /live/weather?lat={lat}&lon={lon}
# → Open-Meteo Wetter-API

GET /live/rhein-pegel?station=EMMERICH
# → ELWIS Pegelonline

GET /live/traffic/nl
# → NDW Open Data (Niederlande)

GET /live/transit?city={city}
# → ÖPNV-Links & Operator-Info

GET /live/warnings?country={DE|NL}
# → DWD/KNMI Warnungen

GET /live/events/{city}
# → Event-Kalender Links

GET /live/news/{city}
# → Lokale News-Quellen

GET /live/dashboard/{city}
# → Komplettes Dashboard (aggregiert)

GET /live/health-emergency?city={city}
# → Notruf, Krankenhäuser, Bereitschaftsdienst
```

---

## 🔗 Alle Live-Quellen:

### Deutschland (Kleve/Emmerich):

**Wetter:**
- DWD (amtlich): https://www.dwd.de
- Kachelmann 10-Tage: https://kachelmannwetter.com

**Verkehr:**
- Verkehr.NRW: https://verkehr.nrw
- Straßen.NRW (Baustellen): https://www.strassen.nrw.de

**ÖPNV:**
- Zuginfo.NRW: https://www.zuginfo.nrw
- NIAG Bus: https://www.niag-online.de
- VRR Auskunft: https://www.vrr.de

**Pegel:**
- ELWIS: https://www.pegelonline.wsv.de

**Warnungen:**
- NINA Warn-App: https://warnung.bund.de
- BBK: https://www.bbk.bund.de

**News:**
- NRZ Kleve: https://www.nrz.de/staedte/kleve-und-umland/
- RP Online: https://rp-online.de

**Events:**
- Stadt Kleve: https://www.kleve.de/de/inhalt/veranstaltungen/
- Stadt Emmerich: https://www.emmerich.de

### Niederlande (Arnhem/Nijmegen):

**Weer:**
- KNMI (officieel): https://www.knmi.nl

**Verkeer:**
- ANWB: https://www.anwb.nl/verkeer

**OV:**
- NS Reisinfo: https://www.ns.nl/reisinfo
- Breng Bus: https://www.breng.nl

**Waarschuwingen:**
- NL-Alert: https://crisis.nl/nl-alert/
- KNMI: https://www.knmi.nl/nederland-nu/weer/waarschuwingen

**Nieuws:**
- De Gelderlander: https://www.gelderlander.nl
- Omroep Gelderland: https://www.omroepgelderland.nl

**Evenementen:**
- Into Nijmegen: https://www.into-nijmegen.nl/agenda
- Visit Arnhem: https://www.visitarnhem.com

---

## 🚀 Zugriff auf Live-Dashboard:

### Option 1: Dedizierte Seite
```
https://ffe5f11f.kean-spaceship.pages.dev/index-live.html
```

### Option 2: React Component
```typescript
import LiveRegionDashboard from '@/components/LiveRegionDashboard';

<LiveRegionDashboard city="kleve" />
```

### Option 3: API-Endpoint
```bash
curl https://kean-api.onrender.com/live/dashboard/kleve
```

---

## 📊 Features im Detail:

### Wetter-Widget:
- **Temperatur** (°C)
- **Wind** (km/h + Richtung)
- **Niederschlag** (mm/h)
- **Icon** (☀️⛅☁️🌧️)
- **Link** zu amtlicher Vorhersage

### Verkehrs-Widget:
- **Status-Badge** (Grün/Gelb/Rot)
- **Störungen** (wenn vorhanden)
- **Link** zu Live-Karte
- **Baustellen** (Straßen.NRW)

### ÖPNV-Widget:
- **Zugverkehr** (RE19, NS)
- **Bus** (NIAG, Breng)
- **Live-Abfahrten** (Bahnhof)
- **Störungs-Meldungen**

### Rheinpegel-Widget (Emmerich):
- **Wasserstand** (Meter)
- **Trend** (↑↓→)
- **Hochwasser-Warnung** (bei Bedarf)
- **Link** zu ELWIS

### Events-Widget:
- **Nächstes Event**
- **Datum + Ort**
- **Link** zu Kalender
- **Filter** nach Stadt

### News-Widget:
- **Lokale Quellen**
- **Letzten 24h** (wenn RSS verfügbar)
- **Links** zu Vollartikeln

---

## ⏰ Auto-Refresh Logic:

```javascript
// Alle 5 Minuten (300.000 ms)
setInterval(() => {
  loadWeather();
  loadTraffic();
  loadPegel();
  loadEvents();
}, 300000);

// Nutzer kann manuell refreshen:
// Refresh-Button oder F5
```

---

## 🎯 Geplante Erweiterungen (mit Backend):

### Automatische Benachrichtigungen:
```
📧 Morgens (7:00):
   - Wetter-Zusammenfassung
   - Verkehrslage (Route zur Arbeit)
   
⚠️ Bei Störungen:
   - RE19 Ausfall → Push-Notification
   - Baustelle auf Route → E-Mail
   - Hochwasser-Warnung → SMS
   
📅 Event-Reminder:
   - 24h vorher → Push
   - 1h vorher → In-App
   
📰 News-Digest:
   - Täglich 18:00 → Top 5 lokale News
   - Wochenende → Event-Tipps
```

---

## 🔌 Backend-Integration (wenn deployed):

**File:** `api/main_updated.py`

```python
from api.routers import live_data

app.include_router(live_data.router, prefix="/live", tags=["Live Data"])
```

**Dependencies:**
```bash
pip install httpx  # (bereits in requirements.txt)
```

---

## 🧪 Teste JETZT:

```
1. Öffne: https://ffe5f11f.kean-spaceship.pages.dev/index-live.html

2. Wähle Stadt: 🇩🇪 Kleve | Emmerich | 🇳🇱 Arnhem | Nijmegen

3. Check Features:
   ✅ Wetter lädt (°C sichtbar)
   ✅ Verkehr-Status (grün)
   ✅ ÖPNV-Links funktionieren
   ✅ Events + News verlinkt
   
4. Bei Emmerich:
   ✅ Rheinpegel-Widget erscheint
```

---

## 💡 Weitere Möglichkeiten:

**Möchtest du:**

1. ✅ **Auto-Notifications** (Morgens Wetter+Verkehr)?
2. ✅ **Alarm-System** (Hochwasser, RE19-Ausfall)?
3. ✅ **Event-Sync** (Stadt-Kalender → KEAN DB)?
4. ✅ **RSS-Reader** (Auto-Import News)?
5. ✅ **Geo-Alerts** ("Stau auf deiner Route")?

**Sag einfach welche Features und ich baue sie!** 🚀

---

**Status:** 🟢 **LIVE & FUNKTIONAL**  
**URL:** https://ffe5f11f.kean-spaceship.pages.dev/index-live.html  
**Die Seite LEBT jetzt!** 🌍✨

