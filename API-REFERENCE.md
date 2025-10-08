# 🔧 KEAN Spaceship – API Reference

**Version:** 2.0.0  
**Base URL (Production):** `https://kean-api.onrender.com`  
**Base URL (Local):** `http://localhost:8000`  
**Docs:** `/docs` (Swagger UI), `/redoc` (ReDoc)

---

## 📋 Table of Contents

- [Authentication](#authentication)
- [Companies](#companies)
- [Events](#events)
- [Funding Programs](#funding-programs)
- [Geo Services](#geo-services)
- [Vendor Services](#vendor-services)
- [Analytics](#analytics)
- [Payments](#payments)
- [WebSocket](#websocket)
- [Rate Limits](#rate-limits)
- [Error Codes](#error-codes)

---

## 🔐 Authentication

### Register User

```http
POST /auth/register
Content-Type: application/json
```

**Request Body:**
```json
{
  "entrepreneur_id": "DE12345TEST",
  "company_name": "Test GmbH",
  "email": "test@example.com",
  "password": "SecurePass123!",
  "country": "DE"
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid-here",
  "email": "test@example.com",
  "entrepreneur_id": "DE12345TEST",
  "created_at": "2025-10-08T12:00:00Z"
}
```

**Rate Limit:** 5 requests/hour per IP

---

### Login (Token)

```http
POST /auth/token
Content-Type: application/x-www-form-urlencoded
```

**Request Body:**
```
username=DE12345TEST&password=SecurePass123!
```

**Response:** `200 OK`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "expires_in": 86400
}
```

**Rate Limit:** 5 requests/minute per IP

---

### 2FA Setup

```http
POST /auth/2fa/setup
Authorization: Bearer {token}
```

**Response:** `200 OK`
```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qr_code": "data:image/png;base64,...",
  "backup_codes": ["12345678", "87654321", ...]
}
```

**Rate Limit:** 3 requests/hour per user

---

### 2FA Verify

```http
POST /auth/2fa/verify
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "totp_code": "123456"
}
```

**Response:** `200 OK`
```json
{
  "verified": true,
  "message": "2FA activated"
}
```

---

## 🏢 Companies

### List Companies

```http
GET /companies?sector={sector}&country={country}&limit={limit}&offset={offset}
```

**Query Parameters:**
- `sector` (optional): Cleantech, Handwerk, Logistik, etc.
- `country` (optional): DE, NL
- `limit` (default: 20, max: 100)
- `offset` (default: 0)

**Response:** `200 OK`
```json
{
  "total": 120,
  "items": [
    {
      "id": "uuid",
      "name": "EcoTech Kleve GmbH",
      "sector": "Cleantech",
      "location": "Kleve",
      "country": "DE",
      "lat": 51.7893,
      "lon": 6.1381,
      "seeking": ["NL Vertriebspartner", "Investoren"],
      "offering": ["H2-Speicherlösungen", "Beratung"],
      "website": "https://example.com",
      "verified": true,
      "created_at": "2025-01-15T10:00:00Z"
    }
  ],
  "limit": 20,
  "offset": 0
}
```

**Rate Limit:** 60 requests/minute per IP

---

### Get Company Details

```http
GET /companies/{company_id}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "name": "EcoTech Kleve GmbH",
  "sector": "Cleantech",
  "location": "Kleve",
  "country": "DE",
  "description": "Innovatives Cleantech-Unternehmen...",
  "contact": {
    "email": "info@ecotech.de",
    "phone": "+49 2821 12345",
    "website": "https://ecotech.example"
  },
  "geo": {
    "lat": 51.7893,
    "lon": 6.1381,
    "address_street": "Beispielstraße 123",
    "address_city": "Kleve",
    "address_zip": "47533"
  },
  "business_profile": {
    "seeking": ["NL Vertriebspartner", "Investoren"],
    "offering": ["H2-Speicherlösungen", "Beratung"],
    "employee_count": 25,
    "annual_revenue_range": "1-5M"
  },
  "stats": {
    "views": 1234,
    "contacts": 45
  },
  "verified": true,
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-10-05T14:30:00Z"
}
```

---

### Search Companies

```http
POST /companies/search
Content-Type: application/json
```

**Request Body:**
```json
{
  "query": "wasserstoff",
  "filters": {
    "sector": ["Cleantech", "Energy"],
    "country": ["DE", "NL"],
    "verified_only": true
  },
  "limit": 20,
  "offset": 0
}
```

**Response:** `200 OK`
```json
{
  "total": 15,
  "items": [...],
  "query_success_rate": 0.93,
  "time_ms": 42
}
```

**Rate Limit:** 60 requests/minute per IP

---

## 📅 Events

### List Events

```http
GET /events?stakeholder={type}&category={cat}&date_from={date}&lang={lang}
```

**Query Parameters:**
- `stakeholder` (optional): citizen, business, government, education, ngo, all
- `category` (optional): Networking, Conference, Workshop, Public Forum
- `date_from` (optional): ISO date (2025-10-01)
- `lang` (optional): de, nl, en

**Response:** `200 OK`
```json
{
  "total": 60,
  "items": [
    {
      "id": "uuid",
      "title": "KEAN Netzwerktreffen: Mobilität der Zukunft",
      "description": "Grenzüberschreitendes Business-Networking...",
      "date": "2025-11-15",
      "location": "Emmerich, Rathaus",
      "category": "Networking",
      "stakeholders": ["business", "government", "citizen"],
      "lang": "de",
      "url": "https://kean.example/events/xyz",
      "lat": 51.8354,
      "lon": 6.2426
    }
  ]
}
```

---

### iCal Feed

```http
GET /events/feed/ical?stakeholder={type}&month={YYYY-MM}
```

**Response:** `200 OK`
```ical
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//KEAN//Event Calendar//EN
BEGIN:VEVENT
UID:uuid@kean.example
DTSTART;VALUE=DATE:20251115
SUMMARY:KEAN Netzwerktreffen: Mobilität der Zukunft
LOCATION:Emmerich, Rathaus
CATEGORIES:Networking
END:VEVENT
END:VCALENDAR
```

**Content-Type:** `text/calendar`

---

## 💰 Funding Programs

### List Programs

```http
GET /funding?quadrant={quad}&country={country}
```

**Query Parameters:**
- `quadrant` (optional): mobility, energy, talent, industry
- `country` (optional): DE, NL, EU

**Response:** `200 OK`
```json
{
  "total": 30,
  "items": [
    {
      "id": "interreg-vi",
      "name": "Interreg VI Deutschland-Nederland",
      "provider": "EU",
      "amount": "bis €500.000",
      "quadrants": ["mobility", "energy", "talent", "industry"],
      "eligibility": "Grenzüberschreitende Projekte DE-NL",
      "deadline": "2025-12-31",
      "url": "https://www.deutschland-nederland.eu"
    }
  ]
}
```

---

## 🗺️ Geo Services

### Nearest Companies

```http
GET /geo/nearest?lat={lat}&lon={lon}&radius={km}&limit={n}
```

**Query Parameters:**
- `lat` (required): Latitude (e.g., 51.85)
- `lon` (required): Longitude (e.g., 6.15)
- `radius` (default: 10, max: 50): Radius in km
- `limit` (default: 10, max: 50)

**Response:** `200 OK`
```json
{
  "center": { "lat": 51.85, "lon": 6.15 },
  "radius_km": 10,
  "items": [
    {
      "id": "uuid",
      "name": "EcoTech Kleve GmbH",
      "location": "Kleve",
      "distance_km": 2.3,
      "lat": 51.7893,
      "lon": 6.1381
    }
  ]
}
```

**Rate Limit:** 60 requests/minute per IP

---

## 🛒 Vendor Services

### Upload Product

```http
POST /vendor/products
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "H2-Speicher Pro 5000",
  "description": "Hocheffiziente Wasserstoffspeicherlösung",
  "price": 12500.00,
  "currency": "EUR",
  "category": "Energy Storage",
  "images": ["https://r2.example.com/..."],
  "stock": 25,
  "visible": true
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "name": "H2-Speicher Pro 5000",
  "company_id": "uuid",
  "price": 12500.00,
  "created_at": "2025-10-08T12:00:00Z"
}
```

**Rate Limit:** 30 requests/hour per user

---

### Upload Product Media (S3/R2)

```http
POST /vendor/products/{product_id}/media
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Request Body:**
```
file: [binary data]
```

**Response:** `200 OK`
```json
{
  "url": "https://r2.example.com/products/uuid/image.jpg",
  "size_bytes": 524288,
  "content_type": "image/jpeg"
}
```

**Rate Limit:** 10 uploads/hour per user  
**Max File Size:** 10 MB

---

## 📊 Analytics

### Track Event

```http
POST /analytics/track
Content-Type: application/json
```

**Request Body:**
```json
{
  "event": "search",
  "path": "/companies",
  "meta": {
    "query": "wasserstoff",
    "results_count": 15,
    "time_ms": 42
  },
  "session_id": "uuid",
  "user_agent": "Mozilla/5.0...",
  "ip_address": "192.168.1.1"
}
```

**Response:** `202 Accepted`

**Rate Limit:** 120 requests/minute per IP

---

### Track Web Vitals

```http
POST /analytics/vitals
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "LCP",
  "value": 1234.5,
  "rating": "good",
  "url": "/companies",
  "user_agent": "Mozilla/5.0..."
}
```

**Response:** `202 Accepted`

---

## 💳 Payments

### Create Checkout (Stripe)

```http
POST /payments/stripe/checkout
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "amount": 19.90,
  "currency": "EUR",
  "product_id": "uuid",
  "success_url": "https://kean.example/success",
  "cancel_url": "https://kean.example/cancel"
}
```

**Response:** `200 OK`
```json
{
  "checkout_url": "https://checkout.stripe.com/...",
  "session_id": "cs_test_..."
}
```

**Rate Limit:** 5 requests/minute per user

---

### Stripe Webhook

```http
POST /payments/stripe/webhook
Stripe-Signature: {signature}
Content-Type: application/json
```

**Request Body:** (Stripe Event)
```json
{
  "type": "payment_intent.succeeded",
  "data": { ... }
}
```

**Response:** `200 OK`

---

### Mollie Webhook

```http
POST /payments/mollie/webhook
Content-Type: application/json
```

**Request Body:**
```json
{
  "id": "tr_..."
}
```

**Response:** `200 OK`

---

## 🔌 WebSocket

### Livefeed Connection

```javascript
const ws = new WebSocket('wss://kean-api.onrender.com/ws/live');

ws.onopen = () => {
  console.log('Connected to Livefeed');
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log(`[${data.type}] ${data.message_de}`);
};

// Send keep-alive every 25s
setInterval(() => ws.send('ping'), 25000);
```

**Message Types:**
- `new_company`: Neues Unternehmen registriert
- `new_event`: Neues Event angelegt
- `new_project`: Neues Projekt gestartet
- `system`: System-Update
- `heartbeat`: Keep-Alive (alle 30s)

**Example Message:**
```json
{
  "type": "new_company",
  "timestamp": "2025-10-08T14:30:00Z",
  "data": {
    "name": "GreenTech Innovations",
    "location": "Nijmegen",
    "sector": "Cleantech"
  },
  "message_de": "🏢 Neues Unternehmen: GreenTech Innovations (Nijmegen)",
  "message_nl": "🏢 Nieuw bedrijf: GreenTech Innovations (Nijmegen)"
}
```

---

## ⚖️ Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| `POST /auth/register` | 5 | 1 hour |
| `POST /auth/token` | 5 | 1 minute |
| `POST /auth/2fa/setup` | 3 | 1 hour |
| `GET /companies` | 60 | 1 minute |
| `POST /companies/search` | 60 | 1 minute |
| `GET /events` | 60 | 1 minute |
| `GET /geo/nearest` | 60 | 1 minute |
| `POST /vendor/products` | 30 | 1 hour |
| `POST /vendor/products/*/media` | 10 | 1 hour |
| `POST /payments/*/checkout` | 5 | 1 minute |
| `POST /analytics/track` | 120 | 1 minute |

**Response on Rate Limit:**
```json
{
  "error": "rate_limit_exceeded",
  "message": "Too many requests",
  "retry_after": 60
}
```

**Status Code:** `429 Too Many Requests`  
**Header:** `Retry-After: 60`

---

## ❌ Error Codes

### HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| `200` | OK | Successful GET/PUT |
| `201` | Created | Successful POST |
| `202` | Accepted | Async processing started |
| `204` | No Content | Successful DELETE |
| `400` | Bad Request | Invalid input |
| `401` | Unauthorized | Missing/invalid token |
| `403` | Forbidden | Insufficient permissions |
| `404` | Not Found | Resource doesn't exist |
| `409` | Conflict | Duplicate entry |
| `422` | Unprocessable Entity | Validation failed |
| `429` | Too Many Requests | Rate limit exceeded |
| `500` | Internal Server Error | Server error |
| `503` | Service Unavailable | Maintenance |

---

### Error Response Format

```json
{
  "error": "validation_error",
  "message": "Invalid email format",
  "details": {
    "field": "email",
    "constraint": "email_format"
  },
  "request_id": "uuid",
  "timestamp": "2025-10-08T12:00:00Z"
}
```

---

### Common Error Codes

| Error Code | Description |
|------------|-------------|
| `validation_error` | Input validation failed |
| `authentication_failed` | Invalid credentials |
| `token_expired` | JWT token expired |
| `2fa_required` | 2FA verification needed |
| `insufficient_permissions` | User lacks required role |
| `resource_not_found` | Requested resource doesn't exist |
| `duplicate_entry` | Unique constraint violation |
| `rate_limit_exceeded` | Too many requests |
| `payment_failed` | Payment processing error |
| `server_error` | Internal server error |

---

## 🔒 Security Headers

All API responses include:

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; connect-src 'self' https:
```

---

## 📝 Request ID Tracking

All requests receive a unique `X-Request-ID` header:

```http
X-Request-ID: 550e8400-e29b-41d4-a716-446655440000
```

Include this ID when reporting issues.

---

## 🌐 API Versioning

Current version: `v2.0.0`

Version is included in response headers:
```http
X-API-Version: 2.0.0
```

Breaking changes will increment major version.

---

## 📚 SDK & Libraries

### JavaScript/TypeScript
```bash
npm install @kean/api-client
```

```typescript
import { KEANClient } from '@kean/api-client';

const client = new KEANClient({
  baseURL: 'https://kean-api.onrender.com',
  apiKey: process.env.KEAN_API_KEY
});

const companies = await client.companies.list({ sector: 'Cleantech' });
```

### Python
```bash
pip install kean-api-client
```

```python
from kean_api import KEANClient

client = KEANClient(
    base_url='https://kean-api.onrender.com',
    api_key=os.getenv('KEAN_API_KEY')
)

companies = client.companies.list(sector='Cleantech')
```

---

## 🆘 Support

- **API Issues:** api-support@kean.example
- **Documentation:** https://docs.kean.example
- **Status Page:** https://status.kean.example
- **GitHub:** https://github.com/kean/spaceship/issues

---

**Last Updated:** 2025-10-08  
**Changelog:** [CHANGELOG.md](./CHANGELOG.md)

