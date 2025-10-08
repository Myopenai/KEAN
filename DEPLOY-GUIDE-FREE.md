# 🚀 KEAN Spaceship – 100% FREE Deployment Guide

> **Schritt-für-Schritt. Copy & Paste. €0/Monat.**

---

## ✅ Was du bekommst (alles kostenlos):

- ☁️ **Cloudflare Pages** (Frontend) → Unbegrenzte Requests
- 🔥 **Render.com** (Backend) → 750h/Monat = 24/7
- 🗄️ **Supabase** (PostgreSQL + Auth) → 500 MB Database
- 🪣 **Cloudflare R2** (Storage) → 10 GB
- 📧 **Resend** (E-Mail) → 3.000/Monat
- ⏰ **Cron-Job.org** (Keep-Alive) → Unbegrenzt

**Total: €0/Monat. Für immer.** ✅

---

## 📋 Prerequisites

- ✅ GitHub Account (kostenlos)
- ✅ Node.js installiert (https://nodejs.org)
- ✅ KEAN Projekt in GitHub Repository

---

## 🎯 Deployment (45 Minuten Total)

---

### **STEP 1: Supabase Database (10 Min)** 🗄️

#### **1.1. Account erstellen**

```bash
# Browser öffnen:
https://supabase.com/dashboard

# Klicke: "Start your project"
# KEINE Kreditkarte erforderlich! ✅
```

#### **1.2. Neues Projekt**

```
New project → Fill in:
  - Name: kean-spaceship
  - Database Password: [GENERIEREN & SPEICHERN!]
  - Region: Europe West (Frankfurt)
  
Klicke: "Create new project"
Warte: ~2 Minuten
```

#### **1.3. Connection String kopieren**

```bash
# In Supabase Dashboard:
Settings → Database → Connection string → URI

# Kopiere:
postgresql://postgres:[YOUR-PASSWORD]@db.abc123xyz.supabase.co:5432/postgres

# Speichere in .env:
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@...
```

#### **1.4. SQL Schema ausführen**

```bash
# In Supabase Dashboard:
SQL Editor → New query

# Öffne lokal: supabase-setup.sql
# Kopiere GESAMTEN Inhalt
# Paste in SQL Editor
# Klicke: "Run"

# ✅ Erfolgsmeldung:
# "✅ KEAN Database Setup Complete!"
# "📊 Tables: 10 created"
```

#### **1.5. API Keys kopieren**

```bash
# Settings → API

# Kopiere:
SUPABASE_URL = https://abc123xyz.supabase.co
SUPABASE_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Speichere in .env
```

**✅ Supabase ready!**

---

### **STEP 2: Render.com Backend (15 Min)** 🔥

#### **2.1. Account erstellen**

```bash
# Browser:
https://render.com/register

# Sign up mit GitHub ✅ (KEINE Kreditkarte!)
```

#### **2.2. Web Service erstellen**

```bash
# Dashboard → "New +" → "Web Service"

# Connect GitHub Repository:
# → Wähle: kean-spaceship-pro (oder dein Repo-Name)
# → Klicke: "Connect"
```

#### **2.3. Configuration**

```yaml
Name: kean-api
Runtime: Python 3
Region: Frankfurt
Branch: main

Build Command:
pip install -r requirements.txt

Start Command:
uvicorn api.main:app --host 0.0.0.0 --port $PORT

Instance Type: FREE ✅
```

#### **2.4. Environment Variables setzen**

**Klicke: "Advanced" → "Add Environment Variable"**

**Kopiere diese (aus deiner .env):**

```bash
# Database
DATABASE_URL = postgresql://postgres:[PASSWORD]@db.abc123xyz.supabase.co:5432/postgres

# Auth
JWT_SECRET = [openssl rand -hex 32]
JWT_ALGORITHM = HS256
JWT_EXPIRE_MINUTES = 1440

# 2FA
TOTP_ISSUER = KEAN Spaceship

# CORS
CORS_ORIGINS = https://kean-spaceship.pages.dev

# Stripe (Test = FREE!)
STRIPE_SECRET_KEY = sk_test_... [von https://dashboard.stripe.com/test/apikeys]
STRIPE_PUBLISHABLE_KEY = pk_test_...
STRIPE_WEBHOOK_SECRET = whsec_... [nach Webhook-Setup]

# Mollie (Test = FREE!)
MOLLIE_API_KEY = test_... [von https://www.mollie.com/dashboard/developers/api-keys]
MOLLIE_WEBHOOK_URL = https://kean-api.onrender.com/payments/mollie/webhook

# Resend (FREE 3k/month)
RESEND_API_KEY = re_... [von https://resend.com/api-keys]
EMAIL_FROM = KEAN <noreply@kean.example>

# Python
PYTHON_VERSION = 3.11.0
PYTHONUNBUFFERED = 1

# Environment
ENVIRONMENT = production
DEBUG = false
```

#### **2.5. Deploy starten**

```bash
Klicke: "Create Web Service"

# Deploy läuft... ⏳ (5-10 Min)
# Logs werden angezeigt
```

#### **2.6. URL kopieren**

```bash
# Nach erfolgreichem Deploy:
# URL: https://kean-api.onrender.com

# Teste:
https://kean-api.onrender.com/docs
# ✅ Swagger UI sollte erscheinen!
```

**✅ Backend ready!**

---

### **STEP 3: Cloudflare Pages (5 Min)** ☁️

#### **3.1. Wrangler installieren**

```bash
# Nur beim ersten Mal:
npm install -g wrangler

# Oder nutze npx (ohne Installation):
# npx wrangler ...
```

#### **3.2. Login**

```bash
npx wrangler login

# Browser öffnet sich automatisch
# Klicke: "Allow"
# ✅ Logged in!
```

#### **3.3. Deploy**

```bash
# In deinem Projekt-Verzeichnis:
npx wrangler pages deploy public --project-name=kean-spaceship

# Output:
# ✨ Success! Uploaded ...
# ✅ Deployment complete!
# 🌎 https://kean-spaceship.pages.dev
```

#### **3.4. Backend-URL verbinden**

```bash
# Browser:
https://dash.cloudflare.com

# Pages → kean-spaceship → Settings → Environment variables

# Add variable:
Production:
  API_BASE = https://kean-api.onrender.com

# Save → Automatic redeploy
```

**✅ Frontend ready!**

---

### **STEP 4: Keep-Alive (5 Min)** ⏰

**Problem:** Render FREE schläft nach 15 Min Inaktivität

**Lösung:** Kostenloser Cron-Job weckt ihn alle 10 Min auf

#### **4.1. Cron-Job.org Account**

```bash
# Browser:
https://cron-job.org/en/

# Sign up (kostenlos, E-Mail)
```

#### **4.2. Cronjob erstellen**

```
Dashboard → "Create cronjob"

Title: KEAN Keep-Alive
URL: https://kean-api.onrender.com/health
Execution schedule: Every 10 minutes
Enabled: ✅

Save
```

**✅ Backend läuft jetzt 24/7!**

---

### **STEP 5: Cloudflare R2 Storage (5 Min)** 🪣

**Für Produktbilder, Uploads, etc.**

#### **5.1. R2 aktivieren**

```bash
# Cloudflare Dashboard → R2

# Klicke: "Purchase R2"
# KEINE Zahlung nötig bei FREE Tier! ✅
```

#### **5.2. Bucket erstellen**

```
Create bucket:
  - Name: kean-products
  - Location: Western Europe
  
Create
```

#### **5.3. API Token**

```
R2 → Manage R2 API Tokens → Create API token

Permissions:
  - Object Read & Write
  
Create

# Kopiere:
Access Key ID: abc123...
Secret Access Key: xyz789...
```

#### **5.4. In Render.com eintragen**

```bash
# Render Dashboard → kean-api → Environment

Add:
  S3_ENDPOINT = https://[ACCOUNT-ID].r2.cloudflarestorage.com
  S3_ACCESS_KEY = abc123...
  S3_SECRET_KEY = xyz789...
  S3_BUCKET = kean-products
  
Save → Redeploy
```

**✅ Storage ready! 10 GB kostenlos!**

---

### **STEP 6: Payments Setup (10 Min)** 💳

#### **6.1. Stripe (Test Mode FREE)**

```bash
# Browser:
https://dashboard.stripe.com/register

# Sign up (kostenlos!)
# Developers → API keys → Test mode

# Kopiere:
STRIPE_SECRET_KEY = sk_test_...
STRIPE_PUBLISHABLE_KEY = pk_test_...
```

**Webhook:**
```
Developers → Webhooks → Add endpoint

URL: https://kean-api.onrender.com/payments/stripe/webhook
Events: payment_intent.succeeded, payment_intent.failed

Add endpoint → Kopiere Webhook Secret
STRIPE_WEBHOOK_SECRET = whsec_...
```

#### **6.2. Mollie (Test Mode FREE)**

```bash
# Browser:
https://www.mollie.com/dashboard/signup

# Sign up (kostenlos!)
# Developers → API keys

# Kopiere:
MOLLIE_API_KEY = test_...
```

**Webhook:**
```
Settings → Website profiles → Add webhook

URL: https://kean-api.onrender.com/payments/mollie/webhook

Save
```

#### **6.3. In Render.com eintragen**

```bash
# Render → kean-api → Environment → Add:

STRIPE_SECRET_KEY = sk_test_...
STRIPE_PUBLISHABLE_KEY = pk_test_...
STRIPE_WEBHOOK_SECRET = whsec_...
MOLLIE_API_KEY = test_...

Save → Redeploy
```

**✅ Payments ready! Unbegrenzte Test-Transactions!**

---

### **STEP 7: Verification & Testing (5 Min)** 🧪

#### **7.1. Backend-Test**

```bash
# Browser:
https://kean-api.onrender.com/docs

# Teste:
GET /health → Execute
# Response: {"status": "healthy"}

GET /companies → Execute
# Response: [Liste der Unternehmen]

GET /events → Execute
# Response: [Liste der Events]
```

#### **7.2. Frontend-Test**

```bash
# Browser:
https://kean-spaceship.pages.dev

# Checke:
✅ Seite lädt
✅ "🛸 KEAN Spaceship" Header sichtbar
✅ Stats werden angezeigt (120 Unternehmen, 60 Events)
✅ Livefeed-Button funktioniert
```

#### **7.3. Auth-Test**

```bash
# In Swagger (https://kean-api.onrender.com/docs):

POST /auth/register
{
  "entrepreneur_id": "DE12345TEST",
  "company_name": "Test GmbH",
  "email": "test@example.com",
  "password": "SecurePass123!"
}

# Response: 200 OK
# ✅ User erstellt!

POST /auth/token
{
  "username": "DE12345TEST",
  "password": "SecurePass123!"
}

# Response: {"access_token": "eyJ...", "token_type": "bearer"}
# ✅ Login funktioniert!
```

**✅ Alles läuft!**

---

## 🎉 SUCCESS! Du hast jetzt:

```
✅ Frontend:  https://kean-spaceship.pages.dev
✅ Backend:   https://kean-api.onrender.com
✅ Database:  Supabase PostgreSQL (500 MB)
✅ Storage:   Cloudflare R2 (10 GB)
✅ Payments:  Stripe + Mollie (Test Mode)
✅ Keep-Alive: Cron-Job aktiv

💰 Kosten: €0/Monat
```

---

## 📊 Limits des FREE Tiers:

| Service | Limit | Reicht für |
|---------|-------|-----------|
| Cloudflare Pages | ∞ Requests | ✅ Immer |
| Render.com | 750h/Monat | ✅ 24/7 (31 Tage) |
| Supabase DB | 500 MB | ✅ ~10.000 Companies |
| Cloudflare R2 | 10 GB | ✅ ~10.000 Bilder |
| Resend E-Mail | 3.000/Monat | ✅ ~100/Tag |
| Stripe Test | ∞ Transactions | ✅ Unbegrenzt |
| Mollie Test | ∞ Transactions | ✅ Unbegrenzt |
| Cron-Job.org | ∞ Jobs | ✅ Unbegrenzt |

---

## 🔐 Secrets & API Keys – Wo bekommst du sie?

### **1. DATABASE_URL** (Supabase)
```
https://supabase.com/dashboard
→ [Dein Projekt] → Settings → Database → Connection string
→ Kopiere: postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres
```

### **2. JWT_SECRET** (generieren)
```bash
openssl rand -hex 32
# Output: a1b2c3d4e5f6... (64 Zeichen)
```

### **3. STRIPE Keys** (Test = FREE)
```
https://dashboard.stripe.com/test/apikeys
→ Secret key: sk_test_...
→ Publishable key: pk_test_...

https://dashboard.stripe.com/test/webhooks
→ Add endpoint → Webhook secret: whsec_...
```

### **4. MOLLIE Key** (Test = FREE)
```
https://www.mollie.com/dashboard/developers/api-keys
→ Test API key: test_...
```

### **5. RESEND Key** (FREE 3k/month)
```
https://resend.com/signup
→ API Keys → Create API Key
→ re_...
```

### **6. VAPID Keys** (Web Push)
```bash
pip install py_vapid
python -c "from py_vapid import Vapid; v=Vapid(); v.generate_keys(); print('PUBLIC:', v.public_key.decode()); print('PRIVATE:', v.private_key.decode())"

# Output:
PUBLIC: BDz...
PRIVATE: xyz...
```

### **7. R2 Access Keys** (Cloudflare)
```
https://dash.cloudflare.com → R2
→ Manage R2 API Tokens → Create API token
→ Access Key ID: abc...
→ Secret Access Key: xyz...
```

---

## 🚀 Deploy-Commands (Copy & Paste)

### **Frontend (Cloudflare Pages)**

```bash
# Login (einmalig)
npx wrangler login

# Deploy
npx wrangler pages deploy public --project-name=kean-spaceship

# ✅ URL: https://kean-spaceship.pages.dev
```

### **Backend (Render.com)**

**Option A: Dashboard (empfohlen)**
- Siehe STEP 2 oben

**Option B: render.yaml (automatisch)**
```bash
# render.yaml ist bereits erstellt!
# Render erkennt es automatisch beim Connect

# Oder manuell triggern:
git push origin main
# → Render deployed automatisch
```

### **Keep-Alive (Cron-Job)**

```bash
# Setup auf: https://cron-job.org
# Siehe STEP 4 oben

# Teste manuell:
curl https://kean-api.onrender.com/health
# {"status":"healthy"}
```

---

## 🧪 Testing nach Deployment

### **1. API Health Check**

```bash
curl https://kean-api.onrender.com/health

# Expected:
# {"status":"healthy","timestamp":"2025-10-08T..."}
```

### **2. Database Connection**

```bash
curl https://kean-api.onrender.com/companies

# Expected:
# [{"id":"...","name":"EcoTech Kleve GmbH",...}, ...]
```

### **3. Auth Flow**

```bash
# Register
curl -X POST https://kean-api.onrender.com/auth/register \
  -H "Content-Type: application/json" \
  -d '{"entrepreneur_id":"TEST123","company_name":"Test GmbH","email":"test@example.com","password":"Test123!"}'

# Login
curl -X POST https://kean-api.onrender.com/auth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=TEST123&password=Test123!"

# Expected:
# {"access_token":"eyJ...","token_type":"bearer"}
```

### **4. Frontend-Test**

```bash
# Browser:
https://kean-spaceship.pages.dev

# Checke:
✅ Seite lädt in < 2 Sekunden
✅ Stats werden angezeigt
✅ Unternehmen & Events sichtbar
✅ Login funktioniert
✅ Service Worker registriert (Console: "✅ Service Worker registered")
```

---

## 🎨 Custom Domain (optional)

### **Frontend Domain**

```bash
# Cloudflare Pages → kean-spaceship → Custom domains

Add domain: kean.example.com
→ Cloudflare konfiguriert DNS automatisch ✅
```

### **Backend Domain**

```bash
# Render.com → kean-api → Settings → Custom Domain

Add: api.kean.example.com
→ CNAME erstellen: api.kean.example.com → kean-api.onrender.com
```

---

## 📈 Monitoring (alles kostenlos)

### **1. Uptime Monitoring**

```bash
# UptimeRobot (FREE 50 Monitors)
https://uptimerobot.com/signUp

# Add Monitor:
  URL: https://kean-api.onrender.com/health
  Interval: 5 minutes
  Alert via: E-Mail
```

### **2. Error Tracking**

```bash
# Sentry (FREE 5k events/month)
https://sentry.io/signup/

pip install sentry-sdk

# api/main.py:
import sentry_sdk
sentry_sdk.init(dsn="https://...@sentry.io/...")
```

### **3. Analytics**

```bash
# Plausible Self-Hosted (FREE)
# Deploy auf Render.com (separater Service)

# Oder: Cloudflare Web Analytics (FREE)
# Dashboard → Analytics → Web Analytics → Add site
```

---

## 🆘 Troubleshooting

### **Problem: Render Backend schläft**

**Symptom:** Erste Request dauert 30s

**Lösung:**
```bash
✅ Cron-Job.org prüfen (läuft alle 10 Min?)
✅ Logs checken: Render Dashboard → Logs
```

### **Problem: Database Connection Error**

```bash
# Checke DATABASE_URL in Render Environment Variables
# Format: postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres

# Teste Connection:
psql $DATABASE_URL
```

### **Problem: CORS Error**

```bash
# Render → kean-api → Environment
# Checke: CORS_ORIGINS enthält https://kean-spaceship.pages.dev

# Redeploy nach Änderung
```

### **Problem: Payments funktionieren nicht**

```bash
# Nutze TEST Keys!
STRIPE_SECRET_KEY = sk_test_... (NICHT sk_live_...)
MOLLIE_API_KEY = test_... (NICHT live_...)

# Test-Cards:
# Stripe: 4242 4242 4242 4242
# Mollie: Automatische Test-Methoden
```

---

## 💰 Kosten-Kontrolle

```bash
# Aktuelle Nutzung prüfen:

# Render.com
Dashboard → kean-api → Metrics
→ Hours used: X / 750

# Supabase
Dashboard → Settings → Usage
→ Database size: X MB / 500 MB

# Cloudflare
Dashboard → Analytics
→ Requests: UNBEGRENZT ✅
```

---

## 🚀 Nächste Schritte

### **Production-Ready machen:**

1. ✅ Custom Domain verbinden
2. ✅ Stripe/Mollie auf Live umstellen (erst bei echten Kunden!)
3. ✅ Monitoring aktivieren (UptimeRobot, Sentry)
4. ✅ Analytics einrichten
5. ✅ Backups konfigurieren (Supabase Auto-Backups)

### **Features aktivieren:**

1. ✅ 2FA testen: `/auth/2fa/setup`
2. ✅ Mobile App starten: `cd kean_mobile_expo && npm start`
3. ✅ Analytics Dashboard: Streamlit lokal
4. ✅ Web Push: Benachrichtigungen aktivieren

---

<div align="center">

## 🎉 FERTIG! Alles kostenlos!

**Keine Kreditkarte. Keine Tricks. Einfach gratis.** 💯

[![Frontend](https://img.shields.io/badge/Frontend-LIVE-success?style=for-the-badge)](https://kean-spaceship.pages.dev)
[![Backend](https://img.shields.io/badge/Backend-LIVE-success?style=for-the-badge)](https://kean-api.onrender.com)
[![Cost](https://img.shields.io/badge/Cost-€0%2FMonat-success?style=for-the-badge)]()

**Viel Erfolg mit KEAN Spaceship! 🛸**

</div>


