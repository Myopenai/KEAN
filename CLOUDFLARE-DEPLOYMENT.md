# ☁️ KEAN Spaceship – Cloudflare Workers/Pages Deployment

## 🎯 Architektur-Übersicht

**Hybrid-Setup:**
- ☁️ **Web Shell (PWA)** → Cloudflare Pages (Static)
- 🔧 **API (FastAPI)** → Railway / Render / Fly.io
- ⚡ **Workers** → Edge Caching & Analytics
- 🗄️ **Database** → Railway PostgreSQL / Supabase
- 🪣 **Storage** → Cloudflare R2 / AWS S3

---

## 🚀 Quick Start

### **1. Cloudflare Pages (Web Shell)**

```bash
# Login
npm run cf:login

# Build
npm run build

# Deploy
npm run deploy
```

**Deine URL:**  
https://kean-spaceship.pages.dev

### **2. Backend auf Railway**

[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template)

**Oder manuell:**

```bash
# Railway CLI installieren
npm i -g @railway/cli

# Login
railway login

# Projekt erstellen
railway init

# Variablen setzen
railway variables set DATABASE_URL=postgresql://...
railway variables set JWT_SECRET=...

# Deploy
railway up
```

**Backend URL:**  
https://kean-api.railway.app

### **3. Backend API-URL konfigurieren**

```bash
# In wrangler.jsonc:
"vars": {
  "API_BASE": "https://kean-api.railway.app"
}

# Oder in Cloudflare Dashboard:
# Settings → Environment Variables → Add Variable
# Name: API_BASE
# Value: https://kean-api.railway.app
```

---

## 📦 Detaillierte Schritte

### **Step 1: Web Shell vorbereiten**

```bash
# Build-Skript ausführbar machen
chmod +x scripts/build-web-shell.sh

# Build
bash scripts/build-web-shell.sh
```

**Überprüfen:**
```bash
ls -la public/
# Sollte enthalten:
# - index.html
# - service-worker.js
# - manifest.json
# - offline.html
# - _headers
# - _redirects
# - static/
```

### **Step 2: Cloudflare Account setup**

1. **Registrieren:** https://dash.cloudflare.com/sign-up
2. **Pages erstellen:**
   - Gehe zu **Workers & Pages**
   - Klicke **Create application**
   - Wähle **Pages** → **Upload assets**
   - Drag & Drop: `public/` Ordner

**Oder via Wrangler CLI:**

```bash
# Login
npx wrangler login

# Deploy
npx wrangler pages deploy public --project-name=kean-spaceship
```

### **Step 3: Custom Domain (optional)**

1. **Domain zu Cloudflare hinzufügen:**
   - Dashboard → **Add a Site** → Domain eingeben
   - Nameserver bei Domain-Registrar ändern

2. **Custom Domain zu Pages verbinden:**
   - Pages Projekt → **Custom domains** → **Set up a custom domain**
   - Domain eingeben: `kean.example.com`
   - DNS automatisch konfiguriert

### **Step 4: KV Namespace erstellen (für Caching)**

```bash
# Production
npx wrangler kv:namespace create CACHE
# Output: id = "abc123..."

# Preview (für Development)
npx wrangler kv:namespace create CACHE --preview
# Output: preview_id = "def456..."
```

**In `wrangler.jsonc` eintragen:**
```json
"kv_namespaces": [
  {
    "binding": "CACHE",
    "id": "abc123...",
    "preview_id": "def456..."
  }
]
```

### **Step 5: D1 Database (optional, für Edge-Analytics)**

```bash
# Database erstellen
npx wrangler d1 create kean-edge-db
# Output: database_id = "xyz789..."

# Schema erstellen
npx wrangler d1 execute kean-edge-db --file=./workers/schema.sql
```

**workers/schema.sql:**
```sql
CREATE TABLE IF NOT EXISTS analytics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event TEXT NOT NULL,
  path TEXT NOT NULL,
  meta TEXT,
  timestamp TEXT NOT NULL
);

CREATE INDEX idx_analytics_event ON analytics(event);
CREATE INDEX idx_analytics_timestamp ON analytics(timestamp);
```

**In `wrangler.jsonc` eintragen:**
```json
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "kean-edge-db",
    "database_id": "xyz789..."
  }
]
```

---

## 🔧 Backend-Deployment-Optionen

### **Option 1: Railway (empfohlen)**

**Vorteile:**
- ✅ Automatisches PostgreSQL
- ✅ Einfaches Deployment
- ✅ $5/Monat Starter-Plan

**Deploy:**
```bash
railway login
railway init
railway add postgresql
railway up
```

**Environment Variables:**
```bash
railway variables set \
  JWT_SECRET=... \
  TOTP_ISSUER="KEAN Spaceship" \
  STRIPE_SECRET_KEY=... \
  MOLLIE_API_KEY=...
```

**Backend URL:**  
https://YOUR-PROJECT.railway.app

---

### **Option 2: Render**

**Vorteile:**
- ✅ Free Tier verfügbar
- ✅ Automatische SSL
- ✅ GitHub Integration

**Deploy:**
1. Gehe zu https://render.com
2. **New** → **Web Service**
3. Connect GitHub Repository
4. **Build Command:** `pip install -r requirements.txt`
5. **Start Command:** `uvicorn api.main:app --host 0.0.0.0 --port $PORT`

**Backend URL:**  
https://kean-api.onrender.com

---

### **Option 3: Fly.io**

**Vorteile:**
- ✅ Edge-Deployment (weltweit)
- ✅ Free Tier
- ✅ Docker-basiert

**Deploy:**
```bash
# Fly CLI installieren
curl -L https://fly.io/install.sh | sh

# Login
flyctl auth login

# Projekt erstellen
flyctl launch

# PostgreSQL erstellen
flyctl postgres create

# Deploy
flyctl deploy
```

**Backend URL:**  
https://kean-api.fly.dev

---

### **Option 4: Vercel (nur für Serverless)**

⚠️ **Hinweis:** Vercel hat 10s Timeout für Serverless Functions.

```bash
vercel login
vercel --prod
```

---

## 🔗 Backend mit Frontend verbinden

### **In Cloudflare Pages:**

**Environment Variables setzen:**
1. Pages Projekt → **Settings** → **Environment variables**
2. **Add variable:**
   - `API_BASE` = `https://kean-api.railway.app`

### **Im Code:**

**public/static/js/app.js:**
```javascript
// Automatische API-Base-Erkennung
const API_BASE = window.ENV?.API_BASE || 
                 'https://kean-api.railway.app';
```

### **CORS konfigurieren:**

**api/main.py:**
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://kean-spaceship.pages.dev",
        "https://kean.example.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## ⚡ Cloudflare Workers (Edge API)

### **Deploy Worker:**

```bash
# Worker deployen
npx wrangler deploy

# Logs ansehen
npx wrangler tail
```

### **Worker-Routing:**

**Option A: Custom Domain:**
```
kean.example.com → Cloudflare Pages
api.kean.example.com → Cloudflare Workers
```

**Option B: Routes:**
```
kean.example.com/* → Pages
kean.example.com/api/* → Workers (Proxy zu Railway)
```

**In `wrangler.jsonc`:**
```json
"routes": [
  {
    "pattern": "kean.example.com/api/*",
    "zone_name": "kean.example.com"
  }
]
```

---

## 📊 Analytics & Monitoring

### **1. Cloudflare Web Analytics (kostenlos)**

1. Dashboard → **Analytics** → **Web Analytics**
2. **Add a site** → Domain eingeben
3. Script-Tag kopieren → in `public/index.html` einfügen:

```html
<script defer src='https://static.cloudflareinsights.com/beacon.min.js' 
        data-cf-beacon='{"token": "YOUR_TOKEN"}'></script>
```

### **2. D1 Analytics (Edge)**

Worker speichert Events automatisch in D1:

```sql
SELECT event, COUNT(*) as count
FROM analytics
WHERE timestamp > datetime('now', '-7 days')
GROUP BY event
ORDER BY count DESC;
```

**Abfragen:**
```bash
npx wrangler d1 execute kean-edge-db --command "SELECT * FROM analytics LIMIT 10"
```

### **3. Backend Analytics**

Weiterhin verfügbar:
- `/analytics/track` → Railway Backend → PostgreSQL
- Streamlit Dashboard → https://kean-admin.railway.app

---

## 🔐 Security

### **1. Headers (_headers file)**

```
/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  X-XSS-Protection: 1; mode=block
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(self), microphone=(), camera=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'
```

### **2. API-Secrets**

**NIEMALS** in Frontend-Code:
- ❌ `STRIPE_SECRET_KEY` im JavaScript
- ✅ Nur `STRIPE_PUBLISHABLE_KEY` im Frontend

**Backend-only Secrets:**
```bash
# Railway
railway variables set STRIPE_SECRET_KEY=sk_live_...
```

### **3. Rate-Limiting**

**Cloudflare Rate Limiting:**
1. Dashboard → **Security** → **WAF**
2. **Rate limiting rules** → **Create rule**
3. Path: `/api/auth/login` → 5 requests/minute

---

## 💰 Kosten-Übersicht

### **Cloudflare (Free Plan):**
- ✅ Pages: Unbegrenzte Requests
- ✅ Workers: 100.000 Requests/Tag
- ✅ KV: 100.000 Reads/Tag, 1.000 Writes/Tag
- ✅ D1: 5 GB Storage
- ✅ R2: 10 GB Storage

### **Railway (Starter $5/Monat):**
- ✅ PostgreSQL (1 GB)
- ✅ 500 Execution Hours
- ✅ 100 GB Egress

### **Gesamt:** ~$5/Monat für Production-Setup

---

## 🧪 Testing

### **Lokales Testen:**

```bash
# Frontend (mit Wrangler)
npm run dev
# → http://localhost:8080

# Backend (lokal)
uvicorn api.main:app --reload
# → http://localhost:8000
```

### **Production-Test:**

```bash
# Health Check
curl https://kean-spaceship.pages.dev/health

# API-Test
curl https://kean-api.railway.app/docs
```

---

## 🐛 Troubleshooting

### **Problem: "Missing entry-point"**

**Lösung:**
```bash
# Stelle sicher, dass wrangler.jsonc existiert
ls -la wrangler.jsonc

# Oder deploye nur Pages:
npx wrangler pages deploy public
```

### **Problem: "CORS Error"**

**Lösung:**
```python
# api/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://kean-spaceship.pages.dev"],
    ...
)
```

### **Problem: "Worker exceeds CPU limit"**

**Lösung:**
```json
// wrangler.jsonc
"limits": {
  "cpu_ms": 50  // Max 50ms pro Request
}
```

Vereinfache Worker-Logic oder nutze Durable Objects.

---

## 🚀 CI/CD mit GitHub Actions

**.github/workflows/cloudflare.yml:**

```yaml
name: Deploy to Cloudflare

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build
        run: npm run build
      
      - name: Deploy to Cloudflare Pages
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          command: pages deploy public --project-name=kean-spaceship
```

**Secrets setzen:**
1. GitHub Repo → **Settings** → **Secrets** → **Actions**
2. **New secret:**
   - `CLOUDFLARE_API_TOKEN` (von https://dash.cloudflare.com/profile/api-tokens)

---

## 📚 Ressourcen

- 📖 **Cloudflare Pages:** https://developers.cloudflare.com/pages/
- ⚡ **Cloudflare Workers:** https://developers.cloudflare.com/workers/
- 🗄️ **D1 Database:** https://developers.cloudflare.com/d1/
- 🪣 **R2 Storage:** https://developers.cloudflare.com/r2/
- 🚂 **Railway Docs:** https://docs.railway.app/

---

## 🎉 Erfolg!

Deine App ist jetzt live:
- 🌐 **Web Shell:** https://kean-spaceship.pages.dev
- 🔧 **API:** https://kean-api.railway.app/docs
- ⚡ **Edge:** Cloudflare Workers (Caching)

**Next Steps:**
1. Custom Domain verbinden
2. Analytics aktivieren
3. Payment-Webhooks testen
4. Performance-Monitoring

---

<div align="center">

**☁️ KEAN Spaceship auf Cloudflare – Schnell, Sicher, Skalierbar.**

[![Deploy](https://img.shields.io/badge/Deploy-Cloudflare-orange?style=for-the-badge&logo=cloudflare)](https://dash.cloudflare.com)

</div>


