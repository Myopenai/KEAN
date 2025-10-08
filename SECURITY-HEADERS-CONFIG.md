# 🔒 KEAN Spaceship – Security Headers Configuration

**Last Updated:** 2025-10-08  
**Compliance:** OWASP Security Headers, DSGVO/AVG, PCI-DSS Ready

---

## 📋 Complete Security Headers Set

### 1️⃣ Cloudflare Pages (_headers file)

**Create:** `public/_headers`

```
/*
  # Strict Transport Security (HSTS)
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  
  # Prevent MIME-type sniffing
  X-Content-Type-Options: nosniff
  
  # Prevent clickjacking
  X-Frame-Options: DENY
  
  # XSS Protection (legacy browsers)
  X-XSS-Protection: 1; mode=block
  
  # Referrer Policy
  Referrer-Policy: strict-origin-when-cross-origin
  
  # Content Security Policy (CSP)
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://kean-api.onrender.com wss://kean-api.onrender.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests
  
  # Permissions Policy
  Permissions-Policy: geolocation=(self), microphone=(), camera=(), payment=(self), usb=(), magnetometer=(), gyroscope=(), accelerometer=()
  
  # Cache Control (für statische Assets)
  Cache-Control: public, max-age=31536000, immutable

# Cache-Control für HTML (immer neu validieren)
/*.html
  Cache-Control: no-cache, no-store, must-revalidate

# API Proxy Headers (wenn Workers als Proxy)
/api/*
  Access-Control-Allow-Origin: https://kean-spaceship.pages.dev
  Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
  Access-Control-Allow-Headers: Content-Type, Authorization
  Access-Control-Max-Age: 86400
```

---

### 2️⃣ FastAPI Backend (Python)

**File:** `api/middleware/security.py`

```python
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
import time
import os

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add security headers to all responses"""
    
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        
        # HSTS
        response.headers["Strict-Transport-Security"] = (
            "max-age=31536000; includeSubDomains; preload"
        )
        
        # Prevent MIME sniffing
        response.headers["X-Content-Type-Options"] = "nosniff"
        
        # Prevent clickjacking
        response.headers["X-Frame-Options"] = "DENY"
        
        # XSS Protection (legacy)
        response.headers["X-XSS-Protection"] = "1; mode=block"
        
        # Referrer Policy
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        
        # CSP for API (strict)
        response.headers["Content-Security-Policy"] = (
            "default-src 'none'; frame-ancestors 'none'"
        )
        
        # Permissions Policy
        response.headers["Permissions-Policy"] = (
            "geolocation=(), microphone=(), camera=(), payment=()"
        )
        
        # API Version
        response.headers["X-API-Version"] = "2.0.0"
        
        # Request ID (for tracking)
        if not response.headers.get("X-Request-ID"):
            response.headers["X-Request-ID"] = str(request.state.request_id)
        
        return response


class RequestIDMiddleware(BaseHTTPMiddleware):
    """Add unique request ID to all requests"""
    
    async def dispatch(self, request: Request, call_next):
        import uuid
        request_id = str(uuid.uuid4())
        request.state.request_id = request_id
        
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        
        return response


class PerformanceMiddleware(BaseHTTPMiddleware):
    """Add performance timing headers"""
    
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        
        response = await call_next(request)
        
        process_time = (time.time() - start_time) * 1000
        response.headers["X-Process-Time"] = f"{process_time:.2f}ms"
        
        return response


def setup_security(app: FastAPI):
    """Configure all security middleware"""
    
    # Request ID (first)
    app.add_middleware(RequestIDMiddleware)
    
    # Performance timing
    app.add_middleware(PerformanceMiddleware)
    
    # Security headers
    app.add_middleware(SecurityHeadersMiddleware)
    
    # Gzip compression
    app.add_middleware(GZipMiddleware, minimum_size=1000)
    
    # Trusted hosts (Production only)
    if os.getenv("ENVIRONMENT") == "production":
        app.add_middleware(
            TrustedHostMiddleware,
            allowed_hosts=[
                "kean-api.onrender.com",
                "api.kean.example",
                "localhost"
            ]
        )
    
    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "https://kean-spaceship.pages.dev",
            "https://kean.example",
            "http://localhost:3000",
            "http://localhost:8501"
        ],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allow_headers=["*"],
        expose_headers=["X-Request-ID", "X-Process-Time", "X-API-Version"],
        max_age=3600
    )
```

**Usage in `api/main.py`:**

```python
from fastapi import FastAPI
from api.middleware.security import setup_security

app = FastAPI(
    title="KEAN Spaceship API",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Setup security middleware
setup_security(app)

# ... rest of your app
```

---

### 3️⃣ Rate Limiting (SlowAPI)

**File:** `api/middleware/rate_limit.py`

```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from fastapi import FastAPI, Request, Response
from fastapi.responses import JSONResponse

# Initialize limiter
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["100/minute"],
    storage_uri="memory://",  # Use Redis in production: "redis://localhost:6379"
    strategy="fixed-window"
)

def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded) -> Response:
    """Custom rate limit error response"""
    return JSONResponse(
        status_code=429,
        content={
            "error": "rate_limit_exceeded",
            "message": "Too many requests. Please try again later.",
            "retry_after": exc.detail.split("Retry after ")[1] if "Retry after" in exc.detail else "60 seconds",
            "request_id": getattr(request.state, "request_id", None)
        },
        headers={
            "Retry-After": "60",
            "X-RateLimit-Limit": str(exc.detail.split(" ")[0]) if " " in exc.detail else "60",
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": str(int(time.time()) + 60)
        }
    )

def setup_rate_limiting(app: FastAPI):
    """Configure rate limiting"""
    
    # Add middleware
    app.state.limiter = limiter
    app.add_middleware(SlowAPIMiddleware)
    app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)
    
    return limiter
```

**Usage in routes:**

```python
from api.middleware.rate_limit import limiter
from fastapi import Request

@router.post("/auth/token")
@limiter.limit("5/minute")
async def login(request: Request, credentials: LoginCredentials):
    ...

@router.post("/auth/register")
@limiter.limit("5/hour")
async def register(request: Request, user: UserCreate):
    ...

@router.post("/payments/stripe/checkout")
@limiter.limit("5/minute")
async def checkout(request: Request, payment: PaymentRequest):
    ...

@router.get("/companies")
@limiter.limit("60/minute")
async def get_companies(request: Request):
    ...
```

---

### 4️⃣ Nginx Reverse Proxy (Self-Hosted Option)

**File:** `nginx.conf`

```nginx
# KEAN Spaceship - Nginx Security Configuration

server {
    listen 443 ssl http2;
    server_name api.kean.example;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/api.kean.example/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.kean.example/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security Headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'none'; frame-ancestors 'none'" always;
    add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;

    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=auth:10m rate=5r/m;
    limit_req_zone $binary_remote_addr zone=api:10m rate=60r/m;
    limit_req_status 429;

    # Proxy to FastAPI
    location / {
        limit_req zone=api burst=20 nodelay;
        
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeouts
        proxy_connect_timeout 30s;
        proxy_send_timeout 30s;
        proxy_read_timeout 30s;
    }

    # Stricter rate limit for auth
    location /auth/ {
        limit_req zone=auth burst=3 nodelay;
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # Health check (no rate limit)
    location /health {
        proxy_pass http://127.0.0.1:8000;
        access_log off;
    }
}

# HTTP → HTTPS Redirect
server {
    listen 80;
    server_name api.kean.example;
    return 301 https://$server_name$request_uri;
}
```

---

### 5️⃣ Environment-Specific Headers

#### Production (Cloudflare)

**Strictest CSP:**
```
Content-Security-Policy: 
  default-src 'self';
  script-src 'self' 'sha256-xyz...' https://static.cloudflareinsights.com;
  style-src 'self' 'sha256-abc...';
  img-src 'self' data: https:;
  font-src 'self' data:;
  connect-src 'self' https://kean-api.onrender.com wss://kean-api.onrender.com https://api.stripe.com;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
  upgrade-insecure-requests;
  block-all-mixed-content
```

#### Development (Local)

**Relaxed CSP:**
```
Content-Security-Policy: 
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' http://localhost:8000 ws://localhost:8000;
  frame-ancestors 'none'
```

---

## 🛡️ Additional Security Measures

### CORS Configuration (FastAPI)

```python
from fastapi.middleware.cors import CORSMiddleware

# Production
origins_prod = [
    "https://kean-spaceship.pages.dev",
    "https://kean.example",
    "https://www.kean.example"
]

# Development
origins_dev = [
    "http://localhost:3000",
    "http://localhost:8501",
    "http://127.0.0.1:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins_prod if os.getenv("ENVIRONMENT") == "production" else origins_dev,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID", "X-Process-Time", "X-RateLimit-*"],
    max_age=3600
)
```

---

### Input Validation (Pydantic)

```python
from pydantic import BaseModel, Field, EmailStr, validator
import re

class UserCreate(BaseModel):
    entrepreneur_id: str = Field(..., min_length=5, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=100)
    company_name: str = Field(..., min_length=2, max_length=200)
    
    @validator('password')
    def validate_password(cls, v):
        """Enforce strong passwords"""
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain lowercase letter')
        if not re.search(r'[0-9]', v):
            raise ValueError('Password must contain number')
        if not re.search(r'[!@#$%^&*(),.?":{}|<>]', v):
            raise ValueError('Password must contain special character')
        return v
    
    @validator('entrepreneur_id')
    def validate_entrepreneur_id(cls, v):
        """Validate DE/NL entrepreneur ID format"""
        # DE: Handelsregister (HRB 12345)
        # NL: KVK (12345678)
        if not (v.startswith('DE') or v.startswith('NL') or v.isdigit()):
            raise ValueError('Invalid entrepreneur ID format')
        return v
```

---

### SQL Injection Prevention

```python
# ✅ GOOD: Parameterized queries (automatic with SQLAlchemy/Prisma)
from sqlalchemy import text

query = text("SELECT * FROM companies WHERE sector = :sector")
result = await db.execute(query, {"sector": user_input})

# ❌ BAD: String concatenation
query = f"SELECT * FROM companies WHERE sector = '{user_input}'"  # NEVER!
```

---

### XSS Prevention

```python
from fastapi.responses import HTMLResponse
from markupsafe import escape

@app.get("/companies/{company_id}/preview")
async def company_preview(company_id: str):
    company = await get_company(company_id)
    
    # Escape user-generated content
    safe_name = escape(company.name)
    safe_desc = escape(company.description)
    
    html = f"""
    <h1>{safe_name}</h1>
    <p>{safe_desc}</p>
    """
    
    return HTMLResponse(content=html)
```

---

## 🔑 Secrets Management

### Environment Variables (Never commit!)

```bash
# .env (NEVER in git!)
DATABASE_URL=postgresql://...
JWT_SECRET=...
STRIPE_SECRET_KEY=...

# .gitignore
.env
.env.local
.env.production
*.pem
*.key
```

### Secrets Rotation Policy

| Secret | Rotation | Automation |
|--------|----------|------------|
| JWT_SECRET | 90 days | Manual |
| Database Password | 90 days | Managed by Supabase |
| Stripe Keys | Yearly | Manual |
| VAPID Keys | Yearly | Manual |
| API Keys (external) | On breach | Immediate |

---

## 🚨 Security Monitoring

### Sentry Configuration

```python
import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration

sentry_sdk.init(
    dsn=os.getenv("SENTRY_DSN"),
    environment=os.getenv("ENVIRONMENT", "development"),
    traces_sample_rate=0.1,  # 10% of transactions
    integrations=[FastApiIntegration()],
    
    # Filter sensitive data
    before_send=lambda event, hint: filter_sensitive_data(event)
)

def filter_sensitive_data(event):
    """Remove passwords, tokens from error reports"""
    if 'request' in event:
        if 'data' in event['request']:
            data = event['request']['data']
            if isinstance(data, dict):
                data.pop('password', None)
                data.pop('token', None)
                data.pop('api_key', None)
    return event
```

---

### Security Audit Log

```python
import logging
from datetime import datetime

security_logger = logging.getLogger("security")

async def log_security_event(
    event_type: str,
    user_id: str = None,
    ip_address: str = None,
    details: dict = None
):
    """Log security-relevant events"""
    
    event = {
        "timestamp": datetime.now().isoformat(),
        "type": event_type,
        "user_id": user_id,
        "ip_address": ip_address,
        "details": details
    }
    
    security_logger.warning(f"SECURITY: {event}")
    
    # Also store in database for compliance
    await db.security_logs.insert_one(event)

# Usage:
await log_security_event(
    event_type="failed_login_attempt",
    user_id="user@example.com",
    ip_address="192.168.1.1",
    details={"reason": "invalid_password", "attempts": 3}
)
```

---

## 📊 Security Headers Verification

### Test Script

```bash
#!/bin/bash
# test-security-headers.sh

API_URL=${1:-"https://kean-api.onrender.com"}

echo "🔒 Testing Security Headers: $API_URL"
echo "=========================================="

response=$(curl -sI "$API_URL/health")

check_header() {
  header_name=$1
  expected=$2
  
  if echo "$response" | grep -qi "$header_name:"; then
    echo "✅ $header_name: Present"
  else
    echo "❌ $header_name: MISSING"
  fi
}

check_header "Strict-Transport-Security"
check_header "X-Content-Type-Options"
check_header "X-Frame-Options"
check_header "Content-Security-Policy"
check_header "Referrer-Policy"
check_header "X-Request-ID"

echo ""
echo "Full Headers:"
echo "$response"
```

**Run:**
```bash
chmod +x test-security-headers.sh
./test-security-headers.sh https://kean-api.onrender.com
```

---

### Online Tools

- **SecurityHeaders.com:** https://securityheaders.com/?q=https://kean-spaceship.pages.dev
- **Mozilla Observatory:** https://observatory.mozilla.org/analyze/kean-spaceship.pages.dev
- **SSL Labs:** https://www.ssllabs.com/ssltest/analyze.html?d=api.kean.example

**Target Score:** A+ on all platforms

---

## 🎯 Security Checklist

### Pre-Deployment

- [ ] All secrets in environment variables (not code)
- [ ] .env in .gitignore
- [ ] Security headers configured
- [ ] Rate limiting active
- [ ] CORS properly configured
- [ ] Input validation (Pydantic)
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (escape user content)
- [ ] CSRF protection (for forms)
- [ ] 2FA enforced for admin roles

### Post-Deployment

- [ ] Security headers verified (A+ score)
- [ ] Rate limits tested (429 responses)
- [ ] SSL certificate valid (A+ SSL Labs)
- [ ] Dependency scanning active (Dependabot)
- [ ] Sentry error tracking configured
- [ ] Security audit log working
- [ ] Backup & disaster recovery tested
- [ ] Penetration test scheduled

---

## 🔐 OWASP Top 10 Mitigation

| Risk | Mitigation | Status |
|------|------------|--------|
| **Injection** | Parameterized queries, Pydantic validation | ✅ |
| **Broken Auth** | JWT + 2FA, Rate limiting | ✅ |
| **Sensitive Data** | HTTPS, Hashed passwords, Encrypted DB | ✅ |
| **XXE** | No XML parsing | ✅ |
| **Broken Access** | RLS, JWT roles | ✅ |
| **Security Misconfig** | Security headers, Default-deny | ✅ |
| **XSS** | Content escaping, CSP | ✅ |
| **Insecure Deserialization** | Pydantic schemas only | ✅ |
| **Components** | Dependabot, Safety checks | 🔄 |
| **Logging** | Security audit log, Sentry | ✅ |

---

## 📚 References

- **OWASP Secure Headers:** https://owasp.org/www-project-secure-headers/
- **CSP Evaluator:** https://csp-evaluator.withgoogle.com/
- **HSTS Preload:** https://hstspreload.org/
- **Mozilla CSP Guide:** https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP

---

**Compliance:** OWASP, DSGVO/AVG, PCI-DSS Ready  
**Audit:** Quarterly security review recommended

