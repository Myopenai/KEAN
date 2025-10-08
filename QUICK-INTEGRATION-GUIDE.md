# ⚡ KEAN Spaceship – 5-Minuten Integration

**Ziel:** Security + Rate-Limiting + Error-Handling SOFORT aktivieren

---

## 🚀 Step 1: Security Middleware (2 Min)

**Datei:** `api/main.py`

```python
from fastapi import FastAPI
from api.middleware.security import setup_security
from api.middleware.rate_limit import setup_rate_limiting

app = FastAPI(
    title="KEAN Spaceship API",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# HINZUFÜGEN:
setup_security(app)        # Security Headers + CORS
setup_rate_limiting(app)   # Rate Limits

# Bestehende Routes...
```

**Test:**
```bash
curl -I http://localhost:8000/health
# Check für: Strict-Transport-Security, X-Content-Type-Options
```

---

## 🚀 Step 2: Rate-Limits in Routes (1 Min)

**Datei:** `api/routers/auth.py`

```python
from fastapi import APIRouter, Request
from api.middleware.rate_limit import limiter

router = APIRouter()

# HINZUFÜGEN @limiter.limit:
@router.post("/token")
@limiter.limit("5/minute")  # ← NEU
async def login(request: Request, ...):  # ← request: Request hinzufügen
    ...

@router.post("/register")
@limiter.limit("5/hour")    # ← NEU
async def register(request: Request, ...):  # ← request: Request hinzufügen
    ...
```

**Wiederhole für:**
- `api/routers/payments.py` → `5/minute`
- `api/routers/vendor.py` → `30/hour` (uploads)

---

## 🚀 Step 3: Error Boundary (1 Min)

**Datei:** `app/layout.tsx` (oder Haupt-App-Datei)

```typescript
import { ErrorBoundary } from '@/components/ErrorBoundary';

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>
        <ErrorBoundary>  {/* ← NEU */}
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
```

---

## 🚀 Step 4: Deploy Headers (1 Min)

**Cloudflare Pages:**

Die Datei `public/_headers` ist bereits erstellt!

```bash
# Nächster Deploy übernimmt automatisch:
git add public/_headers
git commit -m "Add security headers"
git push origin main
```

**Test nach Deploy:**
```bash
curl -I https://kean-spaceship.pages.dev
# Check für: Strict-Transport-Security, Content-Security-Policy
```

---

## ✅ Fertig! (5 Minuten)

### Was jetzt aktiv ist:
- ✅ Security Headers (OWASP)
- ✅ Rate Limiting (5/min Login, 60/min API)
- ✅ Request-ID Tracking
- ✅ Performance Timing
- ✅ Error Boundaries
- ✅ CORS konfiguriert

### Nächste Schritte:
1. ✅ Tests hinzufügen (Guide: TESTING-SETUP-GUIDE.md)
2. ✅ CI/CD aktivieren (bereits in .github/workflows/)
3. ✅ Monitoring (Sentry, siehe RUNBOOK.md)

---

**Zeit:** 5 Minuten  
**Aufwand:** 4 Code-Änderungen  
**Impact:** Security Score 4/5 → 5/5 ✅

