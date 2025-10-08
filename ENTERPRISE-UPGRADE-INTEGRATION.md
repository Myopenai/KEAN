# 🚀 KEAN Enterprise Upgrade - Integration Guide

**Paket:** KEAN-enterprise-upgrade.zip  
**Ziel:** Production-Grade Features aktivieren  
**Zeit:** 2 Stunden Integration

---

## 📦 Was das Upgrade bringt:

```
✅ 2FA/TOTP          Vendor-Auth mit QR-Codes
✅ Payments          Stripe + Mollie Subscriptions
✅ Search 2.0        Postgres FTS + Synonyms
✅ Geo-UI            SuperclusterMap + NearestPanel
✅ PWA-Polish        Manifest + Push + A2HS
✅ Observability     Sentry + Plausible/Matomo
✅ CI/CD             GitHub Actions komplett
```

**Score-Impact:** 4.9/5 → **5.0/5** ⭐⭐⭐⭐⭐

---

## 🗂️ Erwartete Datei-Struktur:

### Backend (Python):
```
api/routers/
├── twofa.py              # 2FA Setup/Verify/Disable
├── payments_ext.py       # Stripe + Mollie (extended)
└── search2.py            # FTS + Synonyms

api/
├── observability_patch.py  # Sentry + Rate-Limits
└── migrations/
    ├── 0002_2fa_payments.py
    └── 0003_search_fts.py
```

### Frontend (TypeScript):
```
components/
├── SuperclusterMap.tsx   # Leaflet + Clustering
├── NearestPanel.tsx      # Geo-Nähe UI
├── analytics.ts          # Plausible/Matomo
├── sentry.client.ts      # Sentry Browser
├── pushClient.ts         # Web Push
└── a2hs.ts               # Add to Home Screen

public/
├── manifest.webmanifest  # PWA Manifest
└── sw.js                 # Enhanced Service Worker
```

### CI/CD:
```
.github/workflows/
├── ci-backend.yml        # Python Lint/Test
├── ci-frontend.yml       # TypeScript Lint/Test
└── smoke.yml             # Health Checks
```

---

## 🔧 Integration Plan (Phase-by-Phase)

### Phase 1: Backend Core (30 Min)

#### 1.1 Dependencies
```bash
# requirements.additions.txt → requirements.txt mergen
cat requirements.additions.txt >> requirements.txt
pip install -r requirements.txt

# Neue Pakete:
# - pyotp (2FA)
# - stripe, mollie-api-python
# - pg-trgm dependencies (falls nicht in Supabase)
```

#### 1.2 Router Integration
```python
# api/main.py oder api/main_updated.py

from api.routers import twofa, payments_ext, search2

# Nach existing routers:
app.include_router(twofa.router, prefix="/auth", tags=["2FA"])
app.include_router(payments_ext.router, prefix="/payments", tags=["Payments"])
app.include_router(search2.router, prefix="/search", tags=["Search 2.0"])
```

#### 1.3 Observability
```python
# api/main.py - GANZ AM ANFANG

from api.observability_patch import init_observability

app = FastAPI(...)

# NACH app-Erstellung, VOR anderen Middlewares:
limiter = init_observability(app)

# Dann existing middlewares (security, rate_limit)
```

---

### Phase 2: Database Migrations (20 Min)

#### 2.1 Alembic Setup (falls noch nicht vorhanden)
```bash
# Falls Alembic noch nicht initialisiert:
alembic init alembic

# alembic.ini anpassen:
# sqlalchemy.url = postgresql://...
```

#### 2.2 Migrations anwenden
```bash
# Kopiere Migrations nach alembic/versions/:
cp api/migrations/0002_2fa_payments.py alembic/versions/
cp api/migrations/0003_search_fts.py alembic/versions/

# Oder direkt in Supabase SQL Editor:
# 1. Öffne Migration 0002 → Kopiere SQL → Run
# 2. Öffne Migration 0003 → Kopiere SQL → Run

# Via Alembic:
alembic upgrade head
```

**Tabellen-Änderungen:**
- `users`: + `twofa_enabled`, `totp_secret`
- `payments`: + `subscription_id`, `subscription_status`
- `companies`: + `search_vector` (tsvector)
- Neue Extensions: `pg_trgm`, `unaccent`

---

### Phase 3: Frontend Integration (40 Min)

#### 3.1 PWA Manifest
```typescript
// public/manifest.webmanifest
{
  "name": "KEAN Spaceship",
  "short_name": "KEAN",
  "description": "Grenzüberschreitende Regionalplattform",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#667eea",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}

// In <head> (index.html oder _app.tsx):
<link rel="manifest" href="/manifest.webmanifest">
```

#### 3.2 Service Worker registrieren
```typescript
// app/layout.tsx oder _app.tsx

useEffect(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => console.log('✅ SW registered'))
      .catch(err => console.error('❌ SW failed:', err));
  }
}, []);
```

#### 3.3 Components einbinden
```typescript
// Geo-Map Page (z.B. app/map/page.tsx)
import SuperclusterMap from '@/components/SuperclusterMap';
import NearestPanel from '@/components/NearestPanel';

export default function MapPage() {
  return (
    <div className="grid lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2">
        <SuperclusterMap />
      </div>
      <div>
        <NearestPanel />
      </div>
    </div>
  );
}
```

#### 3.4 Analytics & Sentry
```typescript
// app/layout.tsx

import { initSentry } from '@/lib/sentry.client';
import { initAnalytics } from '@/lib/analytics';

// In RootLayout:
useEffect(() => {
  initSentry(process.env.NEXT_PUBLIC_SENTRY_DSN);
  initAnalytics(process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN);
}, []);
```

---

### Phase 4: Environment Variables (10 Min)

#### 4.1 Backend (.env)
```bash
# === 2FA ===
TOTP_ISSUER=KEAN Spaceship

# === Payments ===
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_SUB=price_...  # Subscription Price ID

MOLLIE_API_KEY=live_...
MOLLIE_WEBHOOK_URL=https://kean-api.onrender.com/payments/mollie/webhook

# === Monitoring ===
SENTRY_DSN=https://...@sentry.io/...
PLAUSIBLE_DOMAIN=93a9220a.kean-spaceship.pages.dev

# === Search ===
POSTGRES_SEARCH_LANGUAGE=german  # oder dutch
```

#### 4.2 Frontend (Cloudflare Pages Environment Variables)
```bash
# Dashboard → Settings → Environment variables

NEXT_PUBLIC_API_BASE=https://kean-api.onrender.com
NEXT_PUBLIC_SENTRY_DSN=https://...@sentry.io/...
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=93a9220a.kean-spaceship.pages.dev
NEXT_PUBLIC_VAPID_PUBLIC_KEY=BDz...  # Von Backend /push/vapid-public
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
```

---

## 🎯 Datei-Mapping (Exakt)

### Backend → Existing Structure:
```
KEAN-enterprise-upgrade/
├── backend/
│   ├── routers/
│   │   ├── twofa.py           → api/routers/twofa.py
│   │   ├── payments_ext.py    → api/routers/payments_ext.py
│   │   └── search2.py         → api/routers/search2.py
│   ├── observability_patch.py → api/observability_patch.py
│   ├── migrations/
│   │   ├── 0002_*.py          → alembic/versions/0002_*.py
│   │   └── 0003_*.py          → alembic/versions/0003_*.py
│   └── requirements.additions.txt → (merge in requirements.txt)
```

### Frontend → Existing Structure:
```
KEAN-enterprise-upgrade/
├── frontend/
│   ├── components/
│   │   ├── SuperclusterMap.tsx → components/SuperclusterMap.tsx
│   │   ├── NearestPanel.tsx    → components/NearestPanel.tsx
│   │   ├── analytics.ts        → lib/analytics.ts
│   │   ├── sentry.client.ts    → lib/sentry.client.ts
│   │   ├── pushClient.ts       → lib/pushClient.ts
│   │   └── a2hs.ts             → lib/a2hs.ts
│   └── public/
│       ├── manifest.webmanifest → public/manifest.webmanifest
│       └── sw.js                → public/sw.js (merge mit existing)
```

### CI/CD → Existing Structure:
```
KEAN-enterprise-upgrade/
├── .github/workflows/
│   ├── ci-backend.yml    → .github/workflows/backend.yml
│   ├── ci-frontend.yml   → .github/workflows/frontend.yml
│   └── smoke.yml         → .github/workflows/smoke-tests.yml
```

---

## 🚀 Schnell-Integration (Copy & Paste)

### Schritt 1: Dateien extrahieren
```powershell
# ZIP entpacken:
Expand-Archive -Path KEAN-enterprise-upgrade.zip -DestinationPath ./enterprise-temp

# Struktur prüfen:
tree /F enterprise-temp
```

### Schritt 2: Backend-Router kopieren
```powershell
# Router kopieren:
Copy-Item enterprise-temp/backend/routers/*.py api/routers/

# Observability:
Copy-Item enterprise-temp/backend/observability_patch.py api/

# Migrations:
Copy-Item enterprise-temp/backend/migrations/*.py alembic/versions/

# Dependencies mergen:
Get-Content enterprise-temp/backend/requirements.additions.txt | Add-Content requirements.txt
```

### Schritt 3: Frontend-Components kopieren
```powershell
# Components:
Copy-Item enterprise-temp/frontend/components/*.tsx components/
Copy-Item enterprise-temp/frontend/components/*.ts lib/

# PWA:
Copy-Item enterprise-temp/frontend/public/* public/
```

### Schritt 4: CI/CD kopieren
```powershell
# Workflows:
Copy-Item enterprise-temp/.github/workflows/*.yml .github/workflows/
```

---

## 🎯 CI/CD Anpassung für Cloudflare

### Bestehende Pipeline erweitern:

**File:** `.github/workflows/ci.yml` (bereits vorhanden)

```yaml
# ERGÄNZEN mit Enterprise-Features:

jobs:
  # ... existing jobs ...
  
  # NEU: 2FA Tests
  test-2fa:
    name: Test 2FA Flow
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: pip install -r requirements.txt
      - name: Test 2FA endpoints
        run: pytest tests/test_twofa.py -v

  # NEU: Payment Tests
  test-payments:
    name: Test Payment Integration
    runs-on: ubuntu-latest
    env:
      STRIPE_SECRET_KEY: ${{ secrets.STRIPE_TEST_SECRET_KEY }}
      MOLLIE_API_KEY: ${{ secrets.MOLLIE_TEST_API_KEY }}
    steps:
      - uses: actions/checkout@v4
      - name: Setup Python
        uses: actions/setup-python@v5
      - name: Test Stripe/Mollie
        run: pytest tests/test_payments.py -v

  # NEU: Search Performance
  test-search-performance:
    name: Search 2.0 Performance
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_DB: kean_test
        options: >-
          --health-cmd pg_isready
    steps:
      - uses: actions/checkout@v4
      - name: Load test data
        run: psql $DATABASE_URL < test-fixtures/search-dataset.sql
      - name: Benchmark search
        run: |
          pytest tests/test_search_performance.py -v
          # Assert: p95 < 200ms
```

---

## 🔐 GitHub Secrets konfigurieren:

```
Repository Settings → Secrets → Actions → New secret:

=== Monitoring ===
SENTRY_DSN                    https://...@sentry.io/...
SENTRY_AUTH_TOKEN             (für Deployment-Tracking)

=== Payments (TEST) ===
STRIPE_TEST_SECRET_KEY        sk_test_...
STRIPE_TEST_WEBHOOK_SECRET    whsec_...
MOLLIE_TEST_API_KEY           test_...

=== Payments (LIVE) - später ===
STRIPE_SECRET_KEY             sk_live_...
STRIPE_WEBHOOK_SECRET         whsec_...
MOLLIE_API_KEY                live_...

=== Cloudflare ===
CLOUDFLARE_API_TOKEN          (bereits vorhanden)
CLOUDFLARE_ACCOUNT_ID         8c8df1278bdf1a2e47def8fe2c8e5bd0

=== Render ===
RENDER_DEPLOY_HOOK_URL        https://api.render.com/deploy/...
KEAN_API_HEALTH_URL           https://kean-api.onrender.com/health

=== Database ===
DATABASE_URL                  postgresql://...  (für Migrations in CI)
```

---

## 📝 Integration Checklist:

### Backend:
- [ ] `twofa.py` → `api/routers/`
- [ ] `payments_ext.py` → `api/routers/`
- [ ] `search2.py` → `api/routers/`
- [ ] `observability_patch.py` → `api/`
- [ ] Migrations → `alembic/versions/`
- [ ] Requirements mergen
- [ ] `api/main.py` Router include
- [ ] ENV-Variables setzen
- [ ] Migrations fahren (`alembic upgrade head`)

### Frontend:
- [ ] `SuperclusterMap.tsx` → `components/`
- [ ] `NearestPanel.tsx` → `components/`
- [ ] `analytics.ts` → `lib/`
- [ ] `sentry.client.ts` → `lib/`
- [ ] `pushClient.ts` → `lib/`
- [ ] `a2hs.ts` → `lib/`
- [ ] `manifest.webmanifest` → `public/`
- [ ] `sw.js` → `public/` (merge mit existing)
- [ ] Service Worker registrieren
- [ ] Sentry init in `_app.tsx`

### CI/CD:
- [ ] Workflows kopieren → `.github/workflows/`
- [ ] GitHub Secrets konfigurieren
- [ ] Test-Fixtures vorbereiten
- [ ] Smoke-Tests Endpoint setzen

---

## 🧪 Testing der neuen Features:

### 2FA Flow:
```bash
# 1. Register User
POST /auth/register

# 2. Setup 2FA
POST /auth/2fa/setup
# → Returns QR-Code + Secret

# 3. Verify
POST /auth/2fa/verify {"code": "123456"}

# 4. Login mit 2FA
POST /auth/token {"username": "...", "password": "...", "code": "123456"}
```

### Payments:
```bash
# 1. Create Checkout
POST /payments/stripe/checkout {"amount_cents": 1990}
# → Redirect URL

# 2. Subscribe
POST /payments/stripe/subscribe
# → Subscription URL

# 3. Webhook empfangen
# Stripe Dashboard → Webhooks → Test → Send
```

### Search 2.0:
```bash
# Fuzzy + Synonyms
GET /search/companies?q=wasserstof
# → Findet auch "Wasserstoff", "H2", "Hydrogen"

# Performance
# Ziel: < 200ms für 10.000+ Companies
```

---

## 📊 Event-Naming (Standardisierung)

### Analytics Events:
```typescript
// components/analytics.ts

track('kean.search', {
  q: query,
  scope: 'companies',
  results_count: 15,
  time_ms: 42
});

track('kean.geo.nearest', {
  type: 'companies',
  k: 10,
  radius_km: 5
});

track('kean.vendor.login', {
  method: '2fa',
  success: true
});

track('kean.checkout.start', {
  provider: 'stripe',
  amount_cents: 1990
});

track('kean.checkout.paid', {
  provider: 'stripe',
  plan: 'vendor_pro'
});
```

---

## 🎨 UI-Verbesserungen:

### SuperclusterMap Integration:
```typescript
// pages/map.tsx oder entsprechende Seite

import SuperclusterMap from '@/components/SuperclusterMap';

<SuperclusterMap 
  companies={companies}  // von API
  events={events}
  onMarkerClick={(item) => router.push(`/companies/${item.id}`)}
/>
```

### NearestPanel:
```typescript
// Sidebar oder Portal-Seite

import NearestPanel from '@/components/NearestPanel';

<NearestPanel 
  type="companies"  // oder "events"
  limit={5}
/>
```

---

## 🔧 Cloudflare-Spezifische Anpassungen:

### Workers KV (für Caching):
```bash
# KV Namespace für Search-Cache erstellen:
npx wrangler kv:namespace create SEARCH_CACHE

# In wrangler.jsonc:
"kv_namespaces": [
  {
    "binding": "SEARCH_CACHE",
    "id": "YOUR_KV_ID"
  }
]
```

### Edge-Caching für Search:
```javascript
// workers/edge-api.js erweitern

async function handleSearch(request, env) {
  const url = new URL(request.url);
  const query = url.searchParams.get('q');
  
  // Check cache
  const cacheKey = `search:${query}`;
  const cached = await env.SEARCH_CACHE.get(cacheKey, 'json');
  if (cached) return Response.json(cached);
  
  // Fetch from API
  const response = await fetch(`${env.API_BASE}/search/companies?q=${query}`);
  const data = await response.json();
  
  // Cache for 5 minutes
  await env.SEARCH_CACHE.put(cacheKey, JSON.stringify(data), {
    expirationTtl: 300
  });
  
  return Response.json(data);
}
```

---

## 📈 Performance-Ziele (mit Enterprise-Upgrade):

### Search 2.0:
- **Query Success Rate:** ≥90% (vorher 85%)
- **Time-to-Result:** <150ms p95 (vorher 200ms)
- **Synonym Coverage:** 100+ DE/NL Pairs

### Geo-Clustering:
- **Map Load:** <1s for 1000 markers
- **Cluster Performance:** 60 FPS zoom/pan
- **Nearest Query:** <50ms (PostGIS)

### PWA:
- **Lighthouse PWA Score:** ≥95 (vorher 90)
- **Install Rate:** ≥15% of mobile users
- **Offline Functionality:** 100% core features

---

## 🚀 Deployment nach Integration:

```powershell
# 1. Lokale Tests:
npm run test
pytest tests/ -v

# 2. Committen:
git add .
git commit -m "feat: Enterprise upgrade - 2FA, Payments, Search 2.0, PWA"

# 3. Push (triggert CI/CD):
git push origin main

# 4. Cloudflare Deploy (automatisch via GitHub Integration):
# Oder manuell:
npx wrangler pages deploy public --project-name=kean-spaceship

# 5. Migrations (Render Shell oder lokal gegen Supabase):
alembic upgrade head
```

---

## 📊 Score-Prognose:

```
JETZT (4.9/5):
  Testing     ██████████ 5/5
  Security    ██████████ 5/5
  Features    ████████   4/5  ← Fehlt 2FA/Payments/Search 2.0

NACH UPGRADE (5.0/5):
  Testing     ██████████ 5/5
  Security    ██████████ 5/5
  Features    ██████████ 5/5  ← Komplett!
  
  PERFECT SCORE ⭐⭐⭐⭐⭐
```

---

## 🎯 Deine Frage beantwortet:

> "Wenn du möchtest, kann ich das direkt in dein bestehendes Repo mappen..."

**JA BITTE!** 🙌

**Sobald du die ZIP bereitstellst:**
1. Ich extrahiere sie
2. Mappe alle Dateien auf die exakte Struktur
3. Passe Imports an (z.B. `from api.routers.twofa import ...`)
4. Konfiguriere CI für Cloudflare Pages
5. Erstelle Migration-SQL für Supabase (falls Alembic-free gewünscht)
6. Teste alle Integrationen
7. Pushe + Deploye

**Gib mir die ZIP und ich integriere ALLES!** 🚀

---

**Bereit für Upload:** ✅  
**Integration-Zeit:** 2 Stunden  
**Ergebnis:** Perfect Score 5.0/5 ⭐⭐⭐⭐⭐

