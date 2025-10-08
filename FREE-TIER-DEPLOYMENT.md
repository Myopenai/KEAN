# 💰 KEAN Spaceship – 100% KOSTENLOSE Architektur

> **Alles gratis. Für immer. Keine Kreditkarte erforderlich.**

---

## ✅ Komplett kostenlose Tech-Stack

| Service | Kosten | Limits |
|---------|--------|--------|
| ☁️ **Cloudflare Pages** | **FREE** | Unbegrenzte Requests |
| ⚡ **Cloudflare Workers** | **FREE** | 100.000 Requests/Tag |
| 🔥 **Render.com Backend** | **FREE** | 750h/Monat (= 24/7!) |
| 🗄️ **Supabase PostgreSQL** | **FREE** | 500 MB, 2 GB Transfer |
| 🪣 **Cloudflare R2 Storage** | **FREE** | 10 GB Storage |
| 📧 **Resend E-Mail** | **FREE** | 3.000 E-Mails/Monat |
| 📊 **Plausible Analytics** | **SELF-HOSTED** | Unbegrenzt |
| 🔐 **Auth** | **Supabase Auth** | FREE |

**Total: €0/Monat** ✅

---

## 🚀 FREE-Tier-Architektur

```
┌─────────────────────────────────────┐
│  Cloudflare Pages (Frontend)        │  FREE ✅
│  - Web Shell (PWA)                   │
│  - Service Worker                    │
│  - 100% Static                       │
└──────────────┬──────────────────────┘
               │
               ↓
┌─────────────────────────────────────┐
│  Cloudflare Workers (Edge)          │  FREE ✅
│  - Caching (KV)                      │
│  - API Proxy                         │
│  - 100k Requests/Tag                 │
└──────────────┬──────────────────────┘
               │
               ↓
┌─────────────────────────────────────┐
│  Render.com (Backend API)           │  FREE ✅
│  - FastAPI (Python)                  │
│  - 750h/Monat = 24/7                 │
│  - Auto-Sleep bei Inaktivität        │
└──────────────┬──────────────────────┘
               │
               ↓
┌─────────────────────────────────────┐
│  Supabase (Database + Auth)         │  FREE ✅
│  - PostgreSQL (500 MB)               │
│  - Auth (JWT, 2FA, OAuth)            │
│  - Storage (1 GB)                    │
└─────────────────────────────────────┘
```

---

## 🎯 Deployment – Step by Step

### **1. Frontend: Cloudflare Pages** ☁️

```bash
# Login (kostenlos)
npx wrangler login

# Deploy
npx wrangler pages deploy public --project-name=kean-spaceship
```

**Ergebnis:** https://kean-spaceship.pages.dev ✅ **FREE**

---

### **2. Database: Supabase** 🗄️

#### **A. Account erstellen (100% gratis)**

1. Gehe zu https://supabase.com/dashboard
2. **Start your project** (keine Kreditkarte!)
3. **New project:**
   - Name: `kean-spaceship`
   - Database Password: (generieren)
   - Region: `Europe West (Frankfurt)`
4. **Create project** (dauert 2 Min)

#### **B. Connection String kopieren**

Dashboard → **Settings** → **Database** → **Connection string**

```
postgresql://postgres:[PASSWORD]@db.abc123xyz.supabase.co:5432/postgres
```

#### **C. Tables erstellen**

Dashboard → **SQL Editor** → **New query**

```sql
-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entrepreneur_id TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    company_id UUID,
    totp_secret TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Companies Table
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    sector TEXT,
    location TEXT,
    country TEXT CHECK (country IN ('DE', 'NL')),
    lat FLOAT,
    lon FLOAT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Events Table
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    date DATE NOT NULL,
    location TEXT NOT NULL,
    category TEXT,
    stakeholders TEXT[],
    lang TEXT DEFAULT 'de',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analytics Table
CREATE TABLE analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event TEXT NOT NULL,
    path TEXT,
    meta JSONB,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- Payments Table
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    amount DECIMAL(10,2),
    currency TEXT DEFAULT 'EUR',
    status TEXT CHECK (status IN ('pending', 'succeeded', 'failed')),
    provider TEXT CHECK (provider IN ('stripe', 'mollie')),
    external_id TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indices für Performance
CREATE INDEX idx_companies_sector ON companies(sector);
CREATE INDEX idx_events_date ON events(date);
CREATE INDEX idx_analytics_event ON analytics(event);
CREATE INDEX idx_payments_status ON payments(status);
```

**Run** → ✅ Tables erstellt!

---

### **3. Backend: Render.com** 🔥

#### **A. Account erstellen (kostenlos)**

1. Gehe zu https://render.com/register
2. Sign up mit **GitHub** (keine Kreditkarte!)

#### **B. Web Service erstellen**

1. Dashboard → **New** → **Web Service**
2. **Connect Repository** (dein KEAN GitHub Repo)
3. **Configure:**

```yaml
Name: kean-api
Runtime: Python 3
Region: Frankfurt
Branch: main

Build Command:
pip install -r requirements.txt

Start Command:
uvicorn api.main:app --host 0.0.0.0 --port $PORT
```

4. **Instance Type:** **FREE** ✅
5. **Advanced:**

**Environment Variables:**

```bash
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.abc123xyz.supabase.co:5432/postgres
JWT_SECRET=your-secret-key-here-minimum-32-chars
TOTP_ISSUER=KEAN Spaceship
PYTHON_VERSION=3.11.0
```

6. **Create Web Service**

**⏳ Deploy läuft... (5-10 Min)**

**Ergebnis:** https://kean-api.onrender.com ✅ **FREE**

#### **C. Auto-Sleep deaktivieren (optional)**

**Problem:** Render Free schläft nach 15 Min Inaktivität.

**Lösung:** Cron-Job zum Aufwecken (auch kostenlos):

1. Gehe zu https://cron-job.org/en/ (FREE)
2. **Create cronjob:**
   - URL: `https://kean-api.onrender.com/health`
   - Interval: Every 10 minutes
3. Save → ✅ API bleibt wach!

**Alternative:** UptimeRobot (https://uptimerobot.com) – FREE

---

### **4. Storage: Cloudflare R2** 🪣

#### **A. R2 aktivieren**

1. Cloudflare Dashboard → **R2**
2. **Purchase R2** (keine Zahlung nötig bei Free Tier!)
3. **Create bucket:**
   - Name: `kean-products`
   - Location: `Europe`

#### **B. API Token erstellen**

**Settings** → **Manage R2 API Tokens** → **Create API token**

```
Access Key ID: abc123...
Secret Access Key: xyz789...
Endpoint: https://abc123.r2.cloudflarestorage.com
```

#### **C. In Backend konfigurieren**

**Render Environment Variables:**

```bash
S3_ENDPOINT=https://abc123.r2.cloudflarestorage.com
S3_ACCESS_KEY=abc123...
S3_SECRET_KEY=xyz789...
S3_BUCKET=kean-products
```

**Ergebnis:** ✅ 10 GB gratis Storage!

---

### **5. Workers mit KV (Caching)** ⚡

```bash
# KV Namespace erstellen (FREE)
npx wrangler kv:namespace create CACHE

# Output:
# id = "abc123..."
# preview_id = "def456..."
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

```bash
# Worker deployen
npx wrangler deploy
```

**Ergebnis:** ✅ Edge-Caching aktiv!

---

### **6. E-Mail: Resend** 📧

#### **A. Account erstellen**

1. https://resend.com/signup (FREE, keine Kreditkarte)
2. **API Keys** → **Create API key**

```
API Key: re_abc123...
```

#### **B. Domain verifizieren (optional)**

Oder nutze Test-Modus: `onboarding@resend.dev`

#### **C. In Backend nutzen**

```bash
pip install resend
```

```python
# api/utils/email.py
import resend
import os

resend.api_key = os.getenv("RESEND_API_KEY")

def send_welcome_email(to: str, name: str):
    resend.Emails.send({
        "from": "KEAN <noreply@kean.example>",
        "to": to,
        "subject": "Willkommen bei KEAN!",
        "html": f"<h1>Hallo {name}!</h1><p>Willkommen...</p>"
    })
```

**Limit:** 3.000 E-Mails/Monat ✅ **FREE**

---

## 🔐 Auth: Supabase Auth (statt eigener JWT)

**Vorteil:** Komplett managed, kostenlos!

### **Setup:**

**Dashboard** → **Authentication** → **Providers**

- ✅ Email/Password
- ✅ Magic Links
- ✅ OAuth (Google, GitHub)
- ✅ 2FA (TOTP)

### **In Backend:**

```bash
pip install supabase
```

```python
# api/auth.py
from supabase import create_client
import os

supabase = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_KEY")
)

@router.post("/auth/signup")
async def signup(email: str, password: str):
    response = supabase.auth.sign_up({
        "email": email,
        "password": password
    })
    return response

@router.post("/auth/login")
async def login(email: str, password: str):
    response = supabase.auth.sign_in_with_password({
        "email": email,
        "password": password
    })
    return response
```

**Ergebnis:** ✅ Auth komplett kostenlos!

---

## 📊 Analytics: Self-Hosted Plausible

**Problem:** Plausible Cloud = €9/Monat

**Lösung:** Self-Hosted auf Render (FREE!)

### **Deploy:**

```bash
# Neuer Web Service auf Render
git clone https://github.com/plausible/hosting
cd hosting

# docker-compose.yml auf Render deployen
# (oder nutze Render Blueprint)
```

**Alternative:** Umami Analytics (auch FREE self-hosted)

```bash
# Render Blueprint:
https://github.com/umami-software/umami
```

**Ergebnis:** ✅ Analytics ohne Kosten!

---

## 💳 Payments: Kostenlose Testmodi

### **Stripe Test Mode** (FREE)

- ✅ Unbegrenzte Test-Transactions
- ✅ Alle Features
- ❌ Keine echten Zahlungen

```bash
STRIPE_SECRET_KEY=sk_test_...  # FREE forever!
```

### **Mollie Test Mode** (FREE)

- ✅ Unbegrenzte Tests
- ✅ Alle Payment-Methoden

```bash
MOLLIE_API_KEY=test_...  # FREE forever!
```

**Für echte Zahlungen später:**  
→ Upgrade auf Live Mode (keine monatlichen Kosten, nur % pro Transaction)

---

## 🌍 Alternative: Kompletter Deta Space Deploy

**Deta Space = 100% FREE, unlimitiert!**

### **Setup:**

```bash
# Deta CLI
curl -fsSL https://get.deta.dev/space-cli.sh | sh

# Login
space login

# Deploy
space push
```

**Ergebnis:**  
- ✅ Backend (FastAPI)
- ✅ PostgreSQL (unlimitiert!)
- ✅ Storage (unlimitiert!)
- ✅ Auth (eingebaut)

**Alles kostenlos:** https://deta.space/

---

## 💰 Kosten-Vergleich

### **Vorher (mit Railway):**

| Service | Kosten |
|---------|--------|
| Railway | €5/Monat |
| **Total** | **€5/Monat** |

### **Jetzt (100% FREE):**

| Service | Kosten |
|---------|--------|
| Cloudflare Pages | €0 |
| Cloudflare Workers | €0 |
| Render.com Backend | €0 |
| Supabase PostgreSQL | €0 |
| Cloudflare R2 Storage | €0 |
| Resend E-Mail | €0 |
| Supabase Auth | €0 |
| **Total** | **€0/Monat** ✅ |

---

## 📋 FREE-Tier-Limits

### **Cloudflare Pages:**
- ✅ Unbegrenzte Requests
- ✅ Unbegrenzte Builds (500/Monat)
- ✅ Unbegrenzte Bandbreite

### **Cloudflare Workers:**
- ✅ 100.000 Requests/Tag
- ✅ 10ms CPU-Zeit/Request
- ✅ KV: 100.000 Reads/Tag

### **Render.com:**
- ✅ 750 Stunden/Monat (= 31 Tage 24/7!)
- ✅ 512 MB RAM
- ✅ Shared CPU
- ⚠️ Auto-Sleep nach 15 Min (Lösung: Cron-Job)

### **Supabase:**
- ✅ 500 MB Database
- ✅ 2 GB Transfer/Monat
- ✅ 50.000 Auth-Users
- ✅ 1 GB Storage
- ✅ 2 GB Bandbreite

### **Cloudflare R2:**
- ✅ 10 GB Storage
- ✅ 1 Million Klasse-A-Operationen (Writes)
- ✅ 10 Million Klasse-B-Operationen (Reads)

---

## 🚀 Kompletter Free-Deploy (30 Minuten)

### **Schritt 1: Supabase Database (5 Min)**

```bash
1. https://supabase.com/dashboard → New Project
2. SQL Editor → Tables erstellen (siehe oben)
3. Connection String kopieren
```

### **Schritt 2: Render Backend (10 Min)**

```bash
1. https://render.com → New Web Service
2. Connect GitHub Repo
3. Environment Variables setzen:
   DATABASE_URL=postgresql://...
   JWT_SECRET=...
4. Deploy
```

### **Schritt 3: Cloudflare Pages (5 Min)**

```bash
npx wrangler pages deploy public
```

### **Schritt 4: Verbinden (5 Min)**

```bash
# Cloudflare Dashboard → Pages → Settings
Environment Variables:
API_BASE=https://kean-api.onrender.com
```

### **Schritt 5: Cron-Job (5 Min)**

```bash
1. https://cron-job.org
2. New Cron:
   URL: https://kean-api.onrender.com/health
   Interval: Every 10 minutes
```

**Fertig! 🎉 Alles kostenlos!**

---

## 🆙 Wenn du später mehr brauchst (optional)

### **Render Pro (€7/Monat):**
- ✅ Kein Auto-Sleep
- ✅ 1 GB RAM
- ✅ Dedicated CPU

### **Supabase Pro (€25/Monat):**
- ✅ 8 GB Database
- ✅ 50 GB Transfer
- ✅ 100 GB Storage

**Aber für Start: FREE ist genug!** ✅

---

## 🎯 Zusammenfassung

**100% kostenloses Production-Setup:**

1. ✅ **Frontend:** Cloudflare Pages
2. ✅ **Backend:** Render.com (750h/Monat)
3. ✅ **Database:** Supabase PostgreSQL (500 MB)
4. ✅ **Storage:** Cloudflare R2 (10 GB)
5. ✅ **Auth:** Supabase Auth
6. ✅ **E-Mail:** Resend (3k/Monat)
7. ✅ **Caching:** Cloudflare Workers KV
8. ✅ **Analytics:** Self-Hosted Umami

**Kosten: €0/Monat. Für immer.** 💯

---

<div align="center">

## 🎉 Absolut kostenlos. Keine Tricks.

[![Deploy FREE](https://img.shields.io/badge/Deploy-100%25_FREE-success?style=for-the-badge)](https://render.com)

**[🚀 Jetzt starten](#-kompletter-free-deploy-30-minuten)**

</div>


