# KEAN – Implementierungs-Roadmap
**Stakeholder-zentrierte Regionalplattform für Kleve · Emmerich · Arnhem · Nijmegen**

---

## 📋 EXECUTIVE SUMMARY

Diese Roadmap transformiert KEAN von einem Konzept in eine **produktive Regionalplattform** mit:

- ✅ **5 Stakeholder-Portalen** (Bürger, Unternehmen, Verwaltung, Bildung, NGOs)
- ✅ **Förderdatenbank** (Interreg, BAFA, RVO, EU-Programme)
- ✅ **Business-Matchmaking** (grenzüberschreitende Partnervermittlung)
- ✅ **Event-Kalender** (regionale Veranstaltungen, Filter nach Stakeholder)
- ✅ **Ideen-Plattform** (Bürgerbeteiligung & Crowdsourcing)
- ✅ **Impact-Dashboard** (Live-KPIs: Projekte, Jobs, CO₂, Fördergelder)
- ✅ **Erweiterte Suche** (Fuzzy-Search, Facetten, Mehrsprachigkeit)

**Zeitplan:** MVP in 3 Monaten, Full Launch in 9 Monaten  
**Budget:** €250k–€500k (förderfähig via Interreg VI)  
**Tech-Stack:** React, TypeScript, Tailwind CSS, shadcn/ui, Fuse.js, PostgreSQL, Node.js

---

## 🎯 PHASEN-ÜBERSICHT

### **Phase 0: Vorbereitung (Wochen 1–2)**
**Ziel:** Stakeholder-Workshops & Tech-Setup

#### **Aktionen:**
1. **Stakeholder-Workshops** (1 pro Gruppe)
   - [ ] Workshop Bürger (50 TN, Kleve Stadthalle)
   - [ ] Workshop Unternehmen (30 TN, IHK Emmerich)
   - [ ] Workshop Verwaltung (20 TN, Euregio Rhein-Waal)
   - [ ] Workshop Bildung (25 TN, Hochschule Rhein-Waal)
   - [ ] Workshop NGOs (15 TN, BUND Kleve)
   
   **Methode:** World Café, Design Thinking  
   **Output:** User Stories, Priorisierung, Wireframes-Feedback

2. **Tech-Stack finalisieren**
   - [ ] Repository aufsetzen (GitHub, MIT Lizenz)
   - [ ] CI/CD (GitHub Actions: Lint, Test, Deploy)
   - [ ] Hosting (Hetzner/Netcup DE, Transip NL → DSGVO-konform)
   - [ ] Design-System (shadcn/ui + KEAN Branding)

3. **Daten-Quellen scouten**
   - [ ] Open Data NRW API-Zugang
   - [ ] Open Data NL API-Zugang
   - [ ] Interreg Projektliste (Scraping/API?)
   - [ ] OSM Overpass API (POIs)
   - [ ] Verkehrsbetriebe (Abellio, Connexxion → Echtzeitdaten)

---

### **Phase 1: MVP (Wochen 3–14, 3 Monate)**
**Ziel:** Lauffähige Plattform mit Kern-Features

#### **Sprint 1–2: Foundation (4 Wochen)**
- [ ] **Basis-Website** (React, Next.js 14, App Router)
  - Responsive Design (Mobile First)
  - DE/NL Sprachumschaltung (i18next)
  - Header, Footer, Navigation
  - Startseite mit Hero, Quadranten-Karten, Region-Map

- [ ] **Datenbank-Schema** (PostgreSQL)
  ```sql
  -- Tabellen:
  users (id, email, role, stakeholder_type, created_at)
  projects (id, title, desc, quadrant, status, budget, start_date, end_date)
  events (id, title, date, location, category, stakeholders, lang)
  businesses (id, name, sector, location, seeking, offering, country)
  funding_programs (id, name, provider, amount, quadrants, eligibility, deadline)
  ideas (id, title, desc, quadrant, stakeholder, contact, votes, status)
  ```

- [ ] **Backend-API** (Node.js + Express / Next.js API Routes)
  - REST-Endpoints:
    - `GET /api/events?stakeholder=citizen&lang=de`
    - `GET /api/funding?quadrant=energy`
    - `GET /api/businesses?sector=cleantech&country=NL`
    - `POST /api/ideas` (neue Idee einreichen)
    - `GET /api/search?q=wasserstoff&type=business`

#### **Sprint 3–4: Stakeholder-Portale (4 Wochen)**
- [ ] **Bürgerportal** (`/portale/buerger`)
  - Live-Verkehrskarte (OSM + ÖPNV-Overlay)
  - Event-Kalender (Filter: Stadt, Kategorie)
  - Benachrichtigungen (optional: E-Mail/Push)
  
- [ ] **Unternehmensportal** (`/portale/unternehmen`)
  - Business-Matchmaking (Profil-Suche, Filter)
  - Förderdatenbank (Interreg, BAFA, RVO)
  - Standort-Analyzer (Gewerbeflächen-Karte)

- [ ] **Verwaltungsportal** (`/portale/verwaltung`)
  - Projekt-Dashboard (Gantt, Status, Budget)
  - Daten-Hub (Open Data Download)

- [ ] **Bildungsportal** (`/portale/bildung`)
  - Praktikums-Matching (Studierende ↔ Unternehmen)
  - Kurse-Datenbank (E-Learning, Zertifikate)

- [ ] **NGO-Portal** (`/portale/ngo`)
  - Crowdfunding-Projekte (Kickstarter-Style)
  - Ehrenamts-Matching

#### **Sprint 5–6: Kernfunktionen (4 Wochen)**
- [ ] **Erweiterte Suche**
  - Fuse.js Frontend-Integration
  - Backend Fulltext-Search (PostgreSQL `tsvector`)
  - Facetten: Stakeholder, Quadrant, Sprache, Status
  - Fuzzy-Match + Synonyme (H2 = Wasserstof = Waterstof)

- [ ] **Event-Kalender**
  - Kalender-Ansicht (Monat/Woche/Liste)
  - iCal-Export
  - Admin-Interface (Events erstellen/bearbeiten)

- [ ] **Förderdatenbank**
  - Import aus Excel/CSV
  - Fördercheck (Fragebogen → passende Programme)
  - Deadline-Reminder

- [ ] **Business-Matchmaking**
  - Profil-Erstellung (Wizard: 5 Schritte)
  - KI-Vorschläge (einfache Regel-Engine, später ML)
  - Kontakt-Anfragen (Message-System)

---

### **Phase 2: Ausbau (Monate 4–6)**
**Ziel:** Integration externe Daten, erweiterte Features

#### **Sprint 7–8: Open Data Integration (4 Wochen)**
- [ ] **Verkehrsdaten live**
  - Abellio/DB API (Verspätungen, Ausfälle)
  - Verkehrslage Grenzübergänge (Bundespolizei?)
  - E-Lade-Netz (GoingElectric API, OpenChargeMap)

- [ ] **Umweltdaten**
  - Luftqualität (OpenAQ, Umweltbundesamt)
  - Rhein-Pegel (WSV Pegelonline)
  - Lärm-Karte (EU Noise Directive)

- [ ] **Wirtschaftsdaten**
  - Statistisches Landesamt NRW
  - CBS (Centraal Bureau voor de Statistiek, NL)
  - IHK Mitgliederdaten (anonymisiert)

#### **Sprint 9–10: User-Experience (4 Wochen)**
- [ ] **Barrierefreiheit (WCAG 2.1 AA)**
  - Kontraste prüfen (Lighthouse, axe DevTools)
  - Screenreader-Tests (NVDA, JAWS)
  - Tastatur-Navigation
  - Leichte Sprache (Option für alle Texte)

- [ ] **PWA (Progressive Web App)**
  - Service Worker (Offline-Fähigkeit)
  - Install-Prompt (Add to Homescreen)
  - Push-Notifications (optional)

- [ ] **Chatbot** (mehrsprachig)
  - FAQ (z.B. "Wie beantrage ich Interreg?")
  - Routing zu Ansprechpartnern
  - GPT-Integration (später, opt-in)

#### **Sprint 11–12: Gamification & Engagement (4 Wochen)**
- [ ] **Ideen-Wettbewerb**
  - Voting-System (1 User = 1 Vote)
  - Leaderboard (Top 10 Ideen)
  - Prämierung (€5k für Umsetzung)

- [ ] **Impact-Tracking**
  - CO₂-Rechner (pro Projekt, pro Bürger)
  - Jobs-Tracking (neue Arbeitsplätze)
  - Budget-Transparenz (jeder Euro nachvollziehbar)

- [ ] **Badges & Achievements**
  - "Early Adopter" (erste 100 User)
  - "Ideengeber" (Idee eingereicht)
  - "Networker" (3+ Matches)

---

### **Phase 3: Skalierung (Monate 7–9)**
**Ziel:** KI-Features, Partner-Ökosystem, Go-Live

#### **Sprint 13–14: KI & Automation (4 Wochen)**
- [ ] **Predictive Analytics**
  - Verkehrsprognose (ML-Modell, LSTM)
  - Energiebedarf-Prognose (Wärme, H2)
  - Event-Empfehlungen (User-Profil → passende Events)

- [ ] **Sentiment-Analyse**
  - Bürgerfeedback automatisch auswerten
  - Dashboard für Verwaltung (Zufriedenheit live)

- [ ] **Bild-/Video-Analyse**
  - Baustellen-Detektion (Bürger-Upload → OSM-Tag)
  - Barrierefreiheit-Check (z.B. Bordstein-Höhe)

#### **Sprint 15–16: Partner-Ökosystem (4 Wochen)**
- [ ] **API-Dokumentation** (OpenAPI/Swagger)
  - Public API (Rate-Limiting, API-Keys)
  - Partner-Portal (z.B. Stadtwerke integrieren Prosumer-Tool)

- [ ] **Widgets** (Embeddable)
  - Event-Kalender für Kommune-Websites
  - Förderdatenbank-Widget

- [ ] **Open Source**
  - Code auf GitHub (MIT Lizenz)
  - Contribution-Guidelines
  - Community-Forum (Discourse/GitHub Discussions)

#### **Sprint 17–18: Launch-Vorbereitung (4 Wochen)**
- [ ] **Beta-Test** (1 Stadt, z.B. Emmerich)
  - 100 Beta-Tester (20 pro Stakeholder-Gruppe)
  - Feedback-Runden (wöchentlich)
  - Bug-Fixes, UX-Verbesserungen

- [ ] **PR-Kampagne**
  - Pressemitteilung (NRZ, AD, Welt am Sonntag)
  - Social Media (LinkedIn, Twitter/X)
  - Video (3 Min Erklär-Video, DE/NL)

- [ ] **Schulungen**
  - Verwaltung (5 Webinare à 2h)
  - NGOs (2 Workshops)
  - Unternehmen (IHK-Event)

- [ ] **Go-Live** 🎉
  - Launch-Event (Emmerich Rathaus, 200 Gäste)
  - Live-Schaltung (alle 4 Städte gleichzeitig)

---

## 🏗️ TECHNISCHE ARCHITEKTUR

### **Frontend**
```
React 18 + Next.js 14 (App Router)
TypeScript (strict mode)
Tailwind CSS + shadcn/ui
Framer Motion (Animationen)
Fuse.js (Client-Suche)
Recharts (Visualisierungen)
i18next (DE/NL/EN)
PWA (Service Worker)
```

### **Backend**
```
Node.js 20 LTS
Next.js API Routes / Express
PostgreSQL 16 (PostGIS für Geo)
Prisma ORM
Redis (Caching)
ElasticSearch (Fulltext-Suche, optional)
```

### **Hosting**
```
Frontend: Vercel / Netlify (CDN)
Backend: Hetzner Cloud (Nürnberg, DSGVO)
DB: Managed PostgreSQL (Hetzner/DigitalOcean)
Storage: S3-kompatibel (Wasabi/Backblaze)
```

### **CI/CD**
```
GitHub Actions:
- Lint (ESLint, Prettier)
- Test (Jest, Playwright E2E)
- Build (Next.js)
- Deploy (Vercel/Hetzner)
- DB-Migrations (Prisma Migrate)
```

### **Monitoring**
```
Sentry (Fehler-Tracking)
Plausible Analytics (Privacy-First)
Uptime Kuma (Verfügbarkeit)
Grafana + Prometheus (Metriken)
```

---

## 💰 BUDGET & FINANZIERUNG

### **Kostenschätzung (MVP, 3 Monate)**

| Position | Kosten |
|----------|--------|
| **Entwicklung** (2 Fullstack-Devs, 3 Mon) | €60.000 |
| **Design/UX** (1 Designer, 1 Mon) | €8.000 |
| **Projektmanagement** (0,5 FTE, 3 Mon) | €12.000 |
| **Workshops** (5 × €2k) | €10.000 |
| **Hosting** (3 Mon, inkl. Reserve) | €1.500 |
| **Lizenzen** (Figma, Tools) | €500 |
| **Rechtliches** (DSGVO-Audit, AGB) | €5.000 |
| **Marketing** (Video, PR) | €8.000 |
| **Puffer** (20%) | €21.000 |
| **GESAMT MVP** | **€126.000** |

### **Kostenschätzung (Full Launch, 9 Monate)**

| Position | Kosten |
|----------|--------|
| MVP (siehe oben) | €126.000 |
| Phase 2: Ausbau (3 Mon, 2 Devs) | €60.000 |
| Phase 3: Skalierung (3 Mon, 2 Devs + 1 Data Scientist) | €80.000 |
| Open Data Integration (APIs, Scraping) | €15.000 |
| KI-Entwicklung (ML-Modelle) | €25.000 |
| Beta-Test & Schulungen | €12.000 |
| Launch-Event | €8.000 |
| Jahr 1 Betrieb (Hosting, Support) | €24.000 |
| **GESAMT Full Launch** | **€350.000** |

### **Finanzierungsquellen**

#### **1. Interreg VI Deutschland-Nederland (2021–2027)**
- **Förderquote:** 60% (öffentliche Träger), 50% (Private)
- **Max. Fördersumme:** €500.000
- **Antragsstellung:** Q4/2025, Bewilligung Q1/2026
- **Projektpartner:** Stadt Kleve (Lead), Nijmegen, Hochschule Rhein-Waal, HAN

#### **2. Digitalisierungsoffensive NRW**
- **Budget:** bis €50.000 (Komplementärfinanzierung)
- **Fokus:** Digitale Verwaltung, Smart Cities

#### **3. EU Digital Europe Programme**
- **Call:** "Digital Public Services"
- **Budget:** bis €200.000

#### **4. Private Co-Finanzierung**
- IHK Niederrhein, KHN (Kamer van Koophandel Nederland)
- Sponsoren (Sparkasse, Rabobank, Stadtwerke)
- Business-Portal Subscription (€50/Monat → €30k/Jahr bei 50 Unternehmen)

---

## 👥 TEAM & ROLLEN

### **Kernteam (MVP)**
- **1× Product Owner** (0,5 FTE, KEAN-Koordinator)
- **2× Fullstack-Developer** (React, Node.js, PostgreSQL)
- **1× UI/UX Designer** (0,25 FTE)
- **1× Data Engineer** (0,25 FTE, Open Data Integration)
- **1× Community Manager** (0,25 FTE, Stakeholder-Kommunikation)

### **Erweitert (Full Launch)**
- **+1× Data Scientist** (ML, Predictive Analytics)
- **+1× DevOps Engineer** (0,5 FTE)
- **+1× QA/Tester** (0,5 FTE)

### **Beirat (strategisch)**
- Vertreter der 5 Stakeholder-Gruppen
- Quartalstreffen (Roadmap-Review, Priorisierung)

---

## 📊 ERFOLGSKENNZAHLEN (KPIs)

### **MVP (Monat 3)**
- [ ] 500 registrierte Nutzer (100 pro Stakeholder-Gruppe)
- [ ] 20 Unternehmen im Matchmaking
- [ ] 50 Events im Kalender
- [ ] 30 Förderprogramme in DB
- [ ] 10 eingereichte Bürgerideen

### **6 Monate**
- [ ] 2.000 Nutzer
- [ ] 100 Business-Matches
- [ ] 200 Events
- [ ] 5 umgesetzte Bürgerprojekte
- [ ] 80% User-Zufriedenheit (NPS ≥ 50)

### **12 Monate (Ziel)**
- [ ] 10.000 Nutzer (1% der Region)
- [ ] 500 Unternehmen
- [ ] 50 Interreg-Projekte auf Plattform
- [ ] €5 Mio. Fördermittel vermittelt
- [ ] 10.000 t CO₂-Reduktion trackbar

---

## 🚨 RISIKEN & MITIGATIONSSTRATEGIEN

### **Risiko 1: Geringe Nutzer-Akzeptanz**
**Wahrscheinlichkeit:** Mittel | **Impact:** Hoch

**Mitigation:**
- Frühes User-Testing (Workshops, Beta)
- Gamification (Badges, Wettbewerbe)
- Marketing (Social Media, Testimonials)
- Nutzen klar kommunizieren (konkreter Mehrwert)

### **Risiko 2: Datenqualität (Open Data)**
**Wahrscheinlichkeit:** Hoch | **Impact:** Mittel

**Mitigation:**
- Datenvalidierung (automatische Checks)
- Community-Korrekturen (wie Wikipedia)
- Fallback auf manuelle Pflege
- Transparenz ("Daten von [Quelle], Stand [Datum]")

### **Risiko 3: Datenschutz-Verstöße (DSGVO/AVG)**
**Wahrscheinlichkeit:** Niedrig | **Impact:** Sehr Hoch

**Mitigation:**
- DSGVO-Audit (externer Datenschutzbeauftragter)
- Privacy by Design (Data Minimization)
- Hosting in EU (Hetzner DE, Transip NL)
- Transparente Datenschutzerklärung

### **Risiko 4: Förderantrag abgelehnt**
**Wahrscheinlichkeit:** Mittel | **Impact:** Hoch

**Mitigation:**
- Parallele Anträge (Interreg, Digitalisierungsoffensive, EU)
- Plan B: Bootstrapping (kleinere Version, Community-finanziert)
- Frühzeitige Abstimmung mit Förderstellen

### **Risiko 5: Team-Fluktuation**
**Wahrscheinlichkeit:** Mittel | **Impact:** Mittel

**Mitigation:**
- Wissens-Dokumentation (Wiki, Code-Comments)
- Pair-Programming (Knowledge-Sharing)
- Redundanz (mind. 2 Leute pro Technologie)

---

## 📅 MEILENSTEINE & DEADLINES

| Datum | Meilenstein | Deliverables |
|-------|-------------|--------------|
| **2025-10-15** | Stakeholder-Workshops abgeschlossen | User Stories, Priorisierung |
| **2025-10-31** | Tech-Stack finalisiert | Repository, CI/CD, Design-System |
| **2025-11-30** | Sprint 2 abgeschlossen | Basis-Website, DB-Schema, API |
| **2025-12-31** | Sprint 4 abgeschlossen | 5 Stakeholder-Portale |
| **2026-01-31** | MVP-Launch | 500 Nutzer, Beta-Feedback |
| **2026-04-30** | Phase 2 abgeschlossen | Open Data, PWA, Chatbot |
| **2026-06-30** | Interreg-Antrag eingereicht | Förderantrag, Partnervereinbarung |
| **2026-09-30** | Phase 3 abgeschlossen | KI-Features, API-Doku |
| **2026-10-15** | Official Launch 🚀 | PR-Kampagne, Launch-Event |

---

## 🎓 LESSONS LEARNED (Best Practices)

### **1. User-zentriert entwickeln**
- Stakeholder-Workshops VOR Coding
- Wöchentliche User-Tests (5–10 Leute)
- "Build–Measure–Learn"-Loop (Lean Startup)

### **2. Iterativ statt Wasserfall**
- Sprints (2 Wochen)
- MVP → Ausbau → Skalierung
- Frühes Feedback einholen

### **3. Open Source & Transparenz**
- Code auf GitHub (Vertrauen)
- Public Roadmap (Trello/GitHub Projects)
- Open Data (APIs öffentlich)

### **4. Barrierefreiheit von Anfang an**
- WCAG 2.1 AA als Standard
- Nicht nachträglich "hinzufügen"

### **5. Mobile First**
- 70% nutzen Smartphones
- Desktop als Erweiterung, nicht Basis

### **6. Datenschutz = Feature**
- EU-Hosting
- Keine Tracking-Cookies (Plausible statt Google Analytics)
- User-Kontrolle über Daten

---

## 📚 RESSOURCEN & LINKS

### **Förderung**
- [Interreg Deutschland-Nederland](https://www.deutschland-nederland.eu)
- [BAFA Förderung](https://www.bafa.de)
- [RVO (NL)](https://www.rvo.nl)

### **Open Data**
- [Open Data NRW](https://open.nrw)
- [Open Data NL](https://data.overheid.nl)
- [EU Open Data Portal](https://data.europa.eu)

### **Tech-Stack**
- [Next.js](https://nextjs.org)
- [shadcn/ui](https://ui.shadcn.com)
- [Fuse.js](https://fusejs.io)
- [Prisma](https://www.prisma.io)

### **Design & UX**
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Inclusive Design Principles](https://inclusivedesignprinciples.org)

---

## 🤝 KONTAKT & NÄCHSTE SCHRITTE

**Projektleitung KEAN:**  
[Name], [E-Mail], [Telefon]

**Nächste Aktionen:**
1. **Kick-Off Meeting** (alle Stakeholder, 2h)
   - Roadmap vorstellen
   - Rollen klären
   - Workshops terminieren

2. **Förderantrag Interreg VI**
   - Projektskizze (2 Seiten)
   - Partner-Letters of Intent
   - Einreichen bis 31.12.2025

3. **Technisches Setup**
   - GitHub-Org erstellen
   - Domain registrieren (kean.eu?)
   - Hosting-Account

---

**Erstellt:** 2025-10-08  
**Autor:** KEAN Initiative  
**Version:** 1.0  
**Lizenz:** CC BY-SA 4.0

**Fragen? Feedback?** → info@kean.example


