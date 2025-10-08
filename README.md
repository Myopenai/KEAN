# KEAN – Kennis · Erfaring · Assessment · Now

> **Grenzüberschreitende Regionalplattform für Innovation und Zusammenarbeit**  
> Kleve (47533) · Emmerich (NRW) ↔ Arnhem · Nijmegen (NL)

---

## 🌍 Vision

KEAN verbindet Menschen, Unternehmen, Verwaltungen, Bildungseinrichtungen und NGOs in der deutsch-niederländischen Grenzregion. Als **quadrantisches Kader** für Mobilität, Energie, Bildung und Wirtschaft zeigen wir der Welt, wie grenzüberschreitende Innovation funktioniert – **einfach, ambachtlich, kraftvoll**.

---

## ✨ Features

### **Für alle Stakeholder**
- 🔍 **Erweiterte Suche** – Fuzzy-Search mit Facetten (Stakeholder, Quadrant, Sprache)
- 🗺️ **Interaktive Regionskarte** – OpenStreetMap mit Live-Daten
- 🌐 **Mehrsprachig** – Deutsch / Nederlands / English
- 📱 **Mobile First** – Responsive Design, PWA-fähig
- ♿ **Barrierefrei** – WCAG 2.1 AA konform

### **Stakeholder-spezifische Portale**

#### 👥 **Bürger**
- Live-Verkehrslage (ÖPNV, Grenzübergänge)
- Event-Kalender (regionale Veranstaltungen)
- Bürgerbeteiligung (Ideen einreichen, abstimmen)

#### 💼 **Unternehmen**
- Business-Matchmaking (Partner finden DE↔NL)
- Förderdatenbank (Interreg, BAFA, RVO)
- Standort-Analyzer (Gewerbeflächen, H2-Netz)

#### 🏛️ **Verwaltung**
- Projekt-Dashboard (Status, Budget, Meilensteine)
- Open Data Hub (Verkehr, Demografie, Wirtschaft)
- Kollaborations-Tools (Videokonferenz, Dokumente)

#### 🎓 **Bildung**
- Praktikums-Matching (Studierende ↔ Unternehmen)
- E-Learning-Kurse (grenzüberschreitende Zusammenarbeit)
- Open Science Hub (Publikationen, Daten)

#### ❤️ **NGOs**
- Crowdfunding für lokale Projekte
- Ehrenamts-Matching (Skills → Projekte)
- Transparenz-Dashboard (Umweltdaten live)

### **Quadranten**
1. 🚆 **Mobilität & Infrastruktur** – Schiene, Rhein, Rad, H2-Korridore
2. ⚡ **Energie & Klima** – Wasserstoff, Wärmenetze, Prosumer
3. 🎓 **Bildung & Talent** – Dual, angewandt, grenzüberschreitend
4. 🏭 **Wirtschaft & Handwerk** – KMU, High-Tech, Kreislaufwirtschaft

---

## 🚀 Quick Start

### **Option 1: Demo anschauen**
Die Website ist als **Single-File React Component** implementiert:

1. Öffne `kean-enhanced.tsx` in einem React-Projekt
2. Installiere Dependencies:
   ```bash
   npm install framer-motion fuse.js lucide-react recharts
   npm install @radix-ui/react-tooltip @radix-ui/react-popover # ... (shadcn/ui components)
   ```
3. Starte Dev-Server:
   ```bash
   npm run dev
   ```

### **Option 2: Von Grund auf aufbauen**
Folge der **KEAN-IMPLEMENTATION-ROADMAP.md** für ein produktives Setup mit Backend, Datenbank und CI/CD.

---

## 📂 Projektstruktur

```
KEAN/
├── README.md                           # Diese Datei
├── KEAN-STAKEHOLDER-ANALYSE.md         # Ausführliche Stakeholder-Bedürfnisse
├── KEAN-IMPLEMENTATION-ROADMAP.md      # 9-Monats-Plan, Budget, Tech-Stack
├── kean-enhanced.tsx                   # Erweiterte Website (React/TypeScript)
└── assets/                             # (optional) Logos, Bilder, Videos
```

---

## 🎨 Design-Prinzipien

1. **Inklusiv** – Barrierefreiheit von Anfang an (WCAG 2.1 AA)
2. **Transparent** – Open Source, Open Data, offene Prozesse
3. **Einfach** – Max. 3 Klicks zu jeder Information
4. **Ambachtlich** – Handwerkliche Qualität, kein Overengineering
5. **Vertrauenswürdig** – DSGVO/AVG-konform, EU-Hosting

---

## 💡 Stakeholder-Übersicht

| Gruppe | Icon | Bedürfnisse |
|--------|------|-------------|
| **Bürger** | 👥 | Verkehr, Events, Beteiligung |
| **Unternehmen** | 💼 | Partner, Förderung, Fachkräfte |
| **Verwaltung** | 🏛️ | Projekte, Daten, Kollaboration |
| **Bildung** | 🎓 | Praktika, Forschung, Austausch |
| **NGOs** | ❤️ | Crowdfunding, Ehrenamt, Transparenz |

---

## 🔧 Technologie-Stack

### **Frontend**
- **React 18** + **Next.js 14** (App Router)
- **TypeScript** (Strict Mode)
- **Tailwind CSS** + **shadcn/ui** (Design-System)
- **Framer Motion** (Animationen)
- **Fuse.js** (Fuzzy-Search)
- **Recharts** (Daten-Visualisierung)
- **i18next** (Mehrsprachigkeit)

### **Backend** (produktiv)
- **Node.js 20 LTS**
- **PostgreSQL 16** (+ PostGIS für Geodaten)
- **Prisma ORM**
- **Redis** (Caching)

### **Hosting**
- **Frontend:** Vercel / Netlify (CDN, Auto-Deploy)
- **Backend:** Hetzner Cloud (Nürnberg, DSGVO-konform)
- **DB:** Managed PostgreSQL (Hetzner/DigitalOcean)

### **CI/CD**
- **GitHub Actions** (Lint, Test, Deploy)
- **Playwright** (E2E-Tests)
- **Sentry** (Error-Tracking)

---

## 📊 Erfolgsmetriken (KPIs)

### **MVP (3 Monate)**
- ✅ 500 registrierte Nutzer
- ✅ 20 Unternehmen im Matchmaking
- ✅ 50 Events im Kalender
- ✅ 30 Förderprogramme in Datenbank

### **1 Jahr**
- 🎯 10.000 Nutzer (1% der Region)
- 🎯 500 Unternehmen
- 🎯 €5 Mio. Fördermittel vermittelt
- 🎯 10.000 t CO₂-Reduktion trackbar

---

## 💰 Finanzierung

### **Budget (MVP):** €126.000
### **Budget (Full Launch):** €350.000

**Fördergeber:**
- **Interreg VI Deutschland-Nederland** (60% Förderquote, bis €500k)
- **Digitalisierungsoffensive NRW** (bis €50k)
- **EU Digital Europe Programme** (bis €200k)

**Co-Finanzierung:**
- IHK, Kamer van Koophandel
- Sparkasse, Rabobank
- Business-Portal Subscription (€50/Monat)

Details → **KEAN-IMPLEMENTATION-ROADMAP.md**

---

## 🤝 Mitmachen

KEAN ist ein **Open-Source-Projekt**! Wir freuen uns über:

- 🐛 **Bug-Reports** (GitHub Issues)
- 💡 **Feature-Requests** (GitHub Discussions)
- 🔧 **Pull Requests** (siehe CONTRIBUTING.md)
- 📣 **Feedback** (info@kean.example)

### **Stakeholder-Workshops**
Du bist Bürger, Unternehmer, Verwaltung, Bildung oder NGO in der Region?  
**Melde dich für einen Workshop an:** → [Workshop-Anmeldung](#)

---

## 🗺️ Roadmap

| Phase | Zeitraum | Ziel |
|-------|----------|------|
| **Phase 0** | Wochen 1–2 | Stakeholder-Workshops, Tech-Setup |
| **Phase 1** | Wochen 3–14 | **MVP** (Portale, Suche, Events) |
| **Phase 2** | Monate 4–6 | Open Data, PWA, Chatbot |
| **Phase 3** | Monate 7–9 | KI-Features, API, Launch 🚀 |

Vollständige Roadmap → **KEAN-IMPLEMENTATION-ROADMAP.md**

---

## 📚 Dokumentation

- **Stakeholder-Analyse:** [KEAN-STAKEHOLDER-ANALYSE.md](./KEAN-STAKEHOLDER-ANALYSE.md)
- **Implementierungs-Roadmap:** [KEAN-IMPLEMENTATION-ROADMAP.md](./KEAN-IMPLEMENTATION-ROADMAP.md)
- **API-Dokumentation:** (folgt in Phase 3)
- **User-Guide:** (folgt nach MVP)

---

## 🌐 Links

- **Website:** (wird veröffentlicht nach MVP)
- **GitHub:** (Repository wird erstellt)
- **Interreg VI:** https://www.deutschland-nederland.eu
- **Euregio Rhein-Waal:** https://www.euregio.org

---

## 📞 Kontakt

**KEAN Initiative**  
📧 info@kean.example  
📱 +49 (0)2821 · +31 (0)24  
🌐 (Website folgt)

**Social Media:**  
🔗 LinkedIn: (folgt)  
🐦 Twitter/X: (folgt)

---

## 📜 Lizenz

**Code:** MIT License  
**Inhalte:** CC BY-SA 4.0  
**Open Data:** Entsprechend Quellen-Lizenz (meist ODbL, CC0)

---

## 🙏 Danksagungen

Dieses Projekt wäre nicht möglich ohne:

- **Bürger der Region** – für Feedback und Ideen
- **Unternehmen** – für Pilotprojekte und Co-Finanzierung
- **Verwaltungen** – für Open Data und Unterstützung
- **Bildungseinrichtungen** – für Forschung und Praktika
- **NGOs** – für Engagement und Expertise

**Gemeinsam über Grenzen. Einfach. Ambachtlich.** 💪

---

<div align="center">

**🚀 Bereit, die Region zu transformieren?**

[Workshop anmelden](#) · [Code ansehen](#) · [Förderung beantragen](#)

---

**KEAN** – Ein Quadrant, der Wirkung zeigt. Für Generationen.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

</div>


