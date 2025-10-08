# 🚀 KEAN Spaceship Pro – GitHub Codespaces Deployment

## ✅ Quick Start (Automatisch)

**1. Öffne in Codespaces:**

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://github.com/codespaces/new?hide_repo_select=true&ref=main)

**2. Warte auf automatisches Setup** (ca. 3-5 Minuten)
- ✅ PostgreSQL & MinIO starten
- ✅ Python Dependencies installieren
- ✅ Datenbank migrieren & Seeds laden
- ✅ VAPID Keys generieren
- ✅ .env erstellen

**3. Services starten:**

```bash
bash .devcontainer/start-services.sh
```

**4. Öffne deine Apps:**

- 🌐 **Web Shell (PWA):** https://YOUR-CODESPACE-8080.app.github.dev
- 🔧 **FastAPI Swagger:** https://YOUR-CODESPACE-8000.app.github.dev/docs
- 🎨 **Streamlit UI:** https://YOUR-CODESPACE-8501.app.github.dev
- 📊 **Analytics Dashboard:** https://YOUR-CODESPACE-8502.app.github.dev
- 🪣 **MinIO Console:** https://YOUR-CODESPACE-9001.app.github.dev

---

## 📋 Manuelle Setup-Schritte (falls nötig)

### **1. Repository klonen**

```bash
gh repo clone YOUR-USERNAME/kean-spaceship-pro
cd kean-spaceship-pro
```

### **2. Environment konfigurieren**

```bash
cp .env.example .env

# Bearbeite .env:
nano .env
```

**Wichtige Variablen für Codespaces:**

```bash
# Database
DATABASE_URL=postgresql://kean:kean_dev_password@localhost:5432/kean

# JWT
JWT_SECRET=$(openssl rand -hex 32)
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=1440

# 2FA
TOTP_ISSUER=KEAN Spaceship

# Payments
STRIPE_SECRET_KEY=sk_test_...  # Von https://dashboard.stripe.com/test/apikeys
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...  # Nach Webhook-Setup

MOLLIE_API_KEY=test_...  # Von https://www.mollie.com/dashboard/developers/api-keys
MOLLIE_WEBHOOK_URL=https://YOUR-CODESPACE-8000.app.github.dev/payments/mollie/webhook

# S3/MinIO
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin123

# Web Push (automatisch generiert)
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:admin@kean.example
```

### **3. Docker Services starten**

```bash
docker-compose -f docker-compose.codespaces.yml up -d
```

### **4. Python Setup**

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pip install -r requirements_enhanced.txt

# Zusätzliche Packages (2FA, Payments, Analytics)
pip install pyotp qrcode[pil] stripe mollie-api-python matplotlib seaborn
```

### **5. Database Setup**

```bash
# Migrations
alembic upgrade head

# Seed Data
python scripts/db_init.py

# S3 Buckets
python scripts/init_s3.py
```

### **6. Services starten**

```bash
# API (Terminal 1)
uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload

# Streamlit UI (Terminal 2)
streamlit run app_streamlit/app_enhanced.py --server.port 8501 --server.address 0.0.0.0

# Analytics Dashboard (Terminal 3)
streamlit run analytics_dashboard/app_admin/dashboard.py --server.port 8502 --server.address 0.0.0.0

# Web Shell (Terminal 4)
cd public && python -m http.server 8080
```

---

## 🔧 Codespaces-spezifische Konfiguration

### **Port-Forwarding**

GitHub Codespaces forwarded automatisch Ports. Gehe zu **PORTS**-Tab:

| Port | Service | Visibility |
|------|---------|------------|
| 8000 | FastAPI Backend | Public |
| 8501 | Streamlit UI | Public |
| 8502 | Analytics Dashboard | Public |
| 8080 | Web Shell (PWA) | Public |
| 5432 | PostgreSQL | Private |
| 9000 | MinIO API | Private |
| 9001 | MinIO Console | Public |
| 19006 | Expo Dev Server | Public |

**Ports öffentlich machen:**
1. Rechtsklick auf Port
2. **Port Visibility** → **Public**

### **Environment Variables in Codespaces**

Setze Secrets für Production:

```bash
# In GitHub Repository:
Settings → Secrets → Codespaces → New secret

STRIPE_SECRET_KEY=sk_live_...
MOLLIE_API_KEY=live_...
DATABASE_URL=postgresql://prod_user:prod_pass@prod_host/kean
```

Dann in `.env`:

```bash
STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY}
```

### **Persistent Storage**

Codespaces haben **30 GB persistent storage**:

```bash
# Volumes sind automatisch persistent (definiert in devcontainer.json):
kean-postgres-data  → /var/lib/postgresql/data
kean-minio-data     → /data
```

---

## 📱 Mobile App (Expo) in Codespaces

### **1. Expo Setup**

```bash
cd kean_mobile_expo
npm install

# Starte Expo
npm run start
```

### **2. Expo App öffnen**

Codespaces öffnet automatisch Port `19006`. Scanne den QR-Code mit **Expo Go App** (iOS/Android).

**Alternative: Web-Preview**
```bash
npm run web
```

### **3. API-Verbindung konfigurieren**

```bash
# kean_mobile_expo/.env
EXPO_PUBLIC_API_BASE=https://YOUR-CODESPACE-8000.app.github.dev
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## 🔐 Payments Setup

### **Stripe**

1. **Account erstellen:** https://dashboard.stripe.com/register
2. **API Keys:** https://dashboard.stripe.com/test/apikeys
3. **Webhook erstellen:**
   ```
   Endpoint URL: https://YOUR-CODESPACE-8000.app.github.dev/payments/stripe/webhook
   Events: payment_intent.succeeded, payment_intent.payment_failed
   ```
4. **Webhook Secret** kopieren → `.env` als `STRIPE_WEBHOOK_SECRET`

**Testen:**
```bash
# Testcards: https://stripe.com/docs/testing
4242 4242 4242 4242  # Success
4000 0000 0000 9995  # Decline
```

### **Mollie**

1. **Account erstellen:** https://www.mollie.com/dashboard/signup
2. **API Keys:** https://www.mollie.com/dashboard/developers/api-keys
3. **Webhook URL:**
   ```
   https://YOUR-CODESPACE-8000.app.github.dev/payments/mollie/webhook
   ```

---

## 📊 Analytics Dashboard

**Zugriff:**  
https://YOUR-CODESPACE-8502.app.github.dev

**Features:**
- 📈 Top Events (Impressions, Klicks)
- 💰 Payment-Status (Pie-Chart)
- 📅 Zeitreihen (Events/Tag)
- 🔄 Demo-Funnel (Search → View → Login)
- 📊 Retention (7-Tage)

**Datenquellen:**
- `analytics` Tabelle (tracked via `/analytics/track`)
- `payments` Tabelle (Stripe + Mollie)
- `users`, `companies`, `events` Tabellen

---

## 🧪 Testing

### **Unit Tests**

```bash
pytest tests/ -v
```

### **API Tests (mit Coverage)**

```bash
pytest tests/ --cov=api --cov-report=html
open htmlcov/index.html
```

### **End-to-End Tests**

```bash
playwright install
pytest tests/e2e/ --headed
```

---

## 🔒 Security Best Practices

### **1. Secrets Management**

❌ **NIEMALS** in `.env` committen!

```bash
# .gitignore
.env
*.pem
*.key
```

✅ **Verwende GitHub Secrets** (siehe oben)

### **2. JWT Security**

```bash
# .env
JWT_SECRET=$(openssl rand -hex 64)  # Mind. 64 Zeichen!
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=15  # Kurze Lebensdauer = sicherer
```

### **3. HTTPS Only**

Codespaces verwendet automatisch HTTPS. Für Production:

```python
# api/main.py
app.add_middleware(
    HTTPSRedirectMiddleware
)
```

### **4. CORS**

```python
# api/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://YOUR-CODESPACE-8080.app.github.dev",
        "https://kean.example.com"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)
```

### **5. Rate Limiting**

```bash
pip install slowapi

# api/main.py
from slowapi import Limiter
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.post("/auth/login")
@limiter.limit("5/minute")
async def login(...):
    ...
```

---

## 🐛 Troubleshooting

### **Problem: PostgreSQL nicht erreichbar**

```bash
# Prüfen ob Container läuft
docker ps

# Logs checken
docker logs kean-postgres

# Neustart
docker-compose -f docker-compose.codespaces.yml restart postgres
```

### **Problem: Port bereits belegt**

```bash
# Prozess finden
lsof -i :8000

# Beenden
kill -9 PID
```

### **Problem: Migrations fehlschlagen**

```bash
# Reset (VORSICHT: löscht Daten!)
alembic downgrade base
alembic upgrade head

# Oder neue Migration
alembic revision --autogenerate -m "Fix schema"
alembic upgrade head
```

### **Problem: Expo kann nicht connecten**

```bash
# Prüfe API_BASE in .env
echo $EXPO_PUBLIC_API_BASE

# Tunnel statt LAN
npx expo start --tunnel
```

### **Problem: Web Push funktioniert nicht**

```bash
# VAPID Keys neu generieren
python -c "from py_vapid import Vapid; v = Vapid(); v.generate_keys(); print(v.public_key.decode(), v.private_key.decode())"

# In .env eintragen
```

---

## 📦 Production Deployment

### **Option 1: GitHub Pages (Static Frontend)**

```bash
# Build React Native Web
cd kean_mobile_expo
npm run web

# Deploy
gh-pages -d web-build
```

### **Option 2: Vercel (FastAPI + Streamlit)**

```bash
vercel login
vercel --prod
```

### **Option 3: Docker (Self-Hosted)**

```bash
docker build -t kean-spaceship-pro .
docker run -p 8000:8000 -e DATABASE_URL=... kean-spaceship-pro
```

### **Option 4: Kubernetes**

```bash
kubectl apply -f k8s/
```

---

## 🚀 Performance-Optimierung

### **1. Database**

```sql
-- Indices erstellen
CREATE INDEX idx_companies_sector ON companies(sector);
CREATE INDEX idx_events_date ON events(date);
CREATE INDEX idx_payments_status ON payments(status);
```

### **2. Caching mit Redis**

```python
import redis
redis_client = redis.Redis(host='localhost', port=6379, db=0)

@app.get("/companies")
async def get_companies():
    cached = redis_client.get("companies")
    if cached:
        return json.loads(cached)
    
    companies = await db.companies.find().to_list()
    redis_client.setex("companies", 300, json.dumps(companies))
    return companies
```

### **3. Background Jobs mit Celery**

```bash
pip install celery[redis]

# Start Worker
celery -A api.celery worker --loglevel=info
```

---

## 📚 Weitere Ressourcen

- 📖 **FastAPI Docs:** https://fastapi.tiangolo.com
- 📱 **Expo Docs:** https://docs.expo.dev
- 🔐 **Stripe Docs:** https://stripe.com/docs/api
- 💳 **Mollie Docs:** https://docs.mollie.com
- 🎨 **Streamlit Docs:** https://docs.streamlit.io
- 🐘 **PostgreSQL Docs:** https://www.postgresql.org/docs/
- 🐳 **Docker Docs:** https://docs.docker.com

---

## 🆘 Support

**Probleme?**
1. 🔍 Check Logs: `tail -f logs/*.log`
2. 📖 Lies Dokumentation: `KEAN-PRO-COMPLETE-SUMMARY.md`
3. 💬 GitHub Issues: https://github.com/YOUR-USERNAME/kean-spaceship-pro/issues
4. 📧 E-Mail: support@kean.example

---

<div align="center">

## 🎉 Happy Coding in Codespaces!

**KEAN Spaceship Pro – Die Zukunft ist jetzt.**

[![Deploy to Codespaces](https://img.shields.io/badge/Deploy-Codespaces-2ea44f?style=for-the-badge&logo=github)](https://github.com/codespaces/new)

**[🚀 Jetzt starten](#-quick-start-automatisch)** · **[📖 Docs](#)** · **[🐛 Issues](#)**

</div>


