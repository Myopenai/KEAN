# 📊 KEAN Spaceship – KPI Dashboard Spezifikation

**Ziel:** Daten-getriebenes Wachstum & SLO-Monitoring

---

## 🎯 North-Star Metric

**"Qualified Cross-Border Engagements/Woche"**

**Definition:**
- Vendor registriert (DE oder NL)
- UND Profil vervollständigt (≥80%)
- UND mindestens 1 Aktion: Suche, Kontaktanfrage, oder Event-Anmeldung

**Ziel:** 50/Woche (MVP), 200/Woche (6 Monate)

---

## 📈 Core KPIs (Acquisition)

### 1. Vendor Signups

```sql
-- Query
SELECT 
  DATE_TRUNC('week', created_at) as week,
  COUNT(*) as signups,
  COUNT(*) FILTER (WHERE country = 'DE') as signups_de,
  COUNT(*) FILTER (WHERE country = 'NL') as signups_nl
FROM users
WHERE role = 'vendor'
GROUP BY week
ORDER BY week DESC
LIMIT 12;
```

**Target:** 20 Signups/Woche  
**Alert:** < 10/Woche (2 Wochen konsekutiv)

---

### 2. Onboarding Conversion Rate

```sql
-- Funnel
SELECT 
  COUNT(DISTINCT session_id) as started,
  COUNT(DISTINCT session_id) FILTER (WHERE current_step >= 2) as step2,
  COUNT(DISTINCT session_id) FILTER (WHERE current_step >= 3) as step3,
  COUNT(DISTINCT session_id) FILTER (WHERE current_step >= 4) as step4,
  COUNT(DISTINCT session_id) FILTER (WHERE completed = true) as completed,
  
  -- Conversion Rate
  ROUND(
    COUNT(DISTINCT session_id) FILTER (WHERE completed = true)::NUMERIC / 
    NULLIF(COUNT(DISTINCT session_id), 0) * 100, 
    2
  ) as conversion_rate_pct
FROM onboarding_sessions
WHERE started_at > NOW() - INTERVAL '7 days';
```

**Target:** ≥35% Completion Rate  
**Alert:** <25% (3 Tage konsekutiv)

---

## 🔍 Core KPIs (Engagement)

### 3. Search Success Rate (QSR)

```sql
-- Definition: Searches mit ≥1 Ergebnis UND Klick auf Ergebnis
SELECT 
  DATE_TRUNC('day', timestamp) as day,
  COUNT(*) FILTER (WHERE event = 'search') as total_searches,
  COUNT(*) FILTER (
    WHERE event = 'search' 
    AND meta->>'results_count' != '0'
  ) as searches_with_results,
  COUNT(*) FILTER (
    WHERE event = 'search_result_click'
  ) as searches_with_click,
  
  -- QSR
  ROUND(
    COUNT(*) FILTER (WHERE event = 'search_result_click')::NUMERIC / 
    NULLIF(COUNT(*) FILTER (WHERE event = 'search'), 0) * 100,
    2
  ) as qsr_pct
FROM analytics
WHERE timestamp > NOW() - INTERVAL '7 days'
GROUP BY day
ORDER BY day DESC;
```

**Target:** ≥85%  
**Alert:** <75% (2 Tage konsekutiv)

---

### 4. Geo-Nearest Usage

```sql
SELECT 
  COUNT(*) FILTER (WHERE event = 'geo_nearest_search') as geo_searches,
  COUNT(*) FILTER (WHERE event = 'search') as total_searches,
  
  ROUND(
    COUNT(*) FILTER (WHERE event = 'geo_nearest_search')::NUMERIC / 
    NULLIF(COUNT(*) FILTER (WHERE event = 'search'), 0) * 100,
    2
  ) as geo_usage_pct
FROM analytics
WHERE timestamp > NOW() - INTERVAL '7 days';
```

**Target:** ≥25% of searches use Geo  
**Alert:** <15%

---

### 5. Livefeed Engagement

```sql
SELECT 
  COUNT(DISTINCT session_id) as unique_viewers,
  AVG(
    EXTRACT(EPOCH FROM (MAX(timestamp) - MIN(timestamp)))
  ) as avg_session_duration_sec,
  COUNT(*) FILTER (WHERE event = 'livefeed_click') as clicks
FROM analytics
WHERE event IN ('livefeed_start', 'livefeed_click')
  AND timestamp > NOW() - INTERVAL '7 days';
```

**Target:** 30% of sessions use Livefeed, Avg Duration ≥60s  
**Alert:** Usage <15%

---

## 💰 Core KPIs (Monetization)

### 6. Checkout Conversion Rate

```sql
-- Funnel: checkout_initiated → paid
SELECT 
  COUNT(*) FILTER (WHERE event = 'checkout_initiated') as initiated,
  COUNT(*) FILTER (WHERE event = 'checkout_completed') as completed,
  
  ROUND(
    COUNT(*) FILTER (WHERE event = 'checkout_completed')::NUMERIC / 
    NULLIF(COUNT(*) FILTER (WHERE event = 'checkout_initiated'), 0) * 100,
    2
  ) as conversion_rate_pct
FROM analytics
WHERE timestamp > NOW() - INTERVAL '30 days';
```

**Target:** ≥2.5%  
**Alert:** <1.5%

---

### 7. Vendor Pro Adoption

```sql
SELECT 
  COUNT(*) as total_vendors,
  COUNT(*) FILTER (WHERE subscription_tier = 'pro') as pro_vendors,
  
  ROUND(
    COUNT(*) FILTER (WHERE subscription_tier = 'pro')::NUMERIC / 
    NULLIF(COUNT(*), 0) * 100,
    2
  ) as pro_share_pct
FROM users
WHERE role = 'vendor';
```

**Target:** ≥15% Vendor Pro Share  
**Alert:** <10%

---

## 🔄 Core KPIs (Retention)

### 8. Retention Cohorts

```sql
WITH cohorts AS (
  SELECT 
    user_id,
    DATE_TRUNC('week', created_at) as cohort_week
  FROM users
  WHERE role = 'vendor'
),
activity AS (
  SELECT DISTINCT
    user_id,
    DATE_TRUNC('week', timestamp) as activity_week
  FROM analytics
  WHERE event IN ('search', 'company_view', 'portal_login')
)
SELECT 
  c.cohort_week,
  COUNT(DISTINCT c.user_id) as cohort_size,
  COUNT(DISTINCT CASE WHEN a.activity_week = c.cohort_week + INTERVAL '7 days' THEN a.user_id END) as retained_d7,
  COUNT(DISTINCT CASE WHEN a.activity_week = c.cohort_week + INTERVAL '30 days' THEN a.user_id END) as retained_d30,
  
  ROUND(
    COUNT(DISTINCT CASE WHEN a.activity_week = c.cohort_week + INTERVAL '7 days' THEN a.user_id END)::NUMERIC / 
    NULLIF(COUNT(DISTINCT c.user_id), 0) * 100,
    2
  ) as retention_d7_pct,
  
  ROUND(
    COUNT(DISTINCT CASE WHEN a.activity_week = c.cohort_week + INTERVAL '30 days' THEN a.user_id END)::NUMERIC / 
    NULLIF(COUNT(DISTINCT c.user_id), 0) * 100,
    2
  ) as retention_d30_pct
FROM cohorts c
LEFT JOIN activity a ON c.user_id = a.user_id
GROUP BY c.cohort_week
ORDER BY c.cohort_week DESC
LIMIT 12;
```

**Target:** D7 ≥20%, D30 ≥12%  
**Alert:** D7 <15%, D30 <8%

---

## 🚨 SLO Metrics

### 9. API Performance (p95, p99)

```sql
SELECT 
  DATE_TRUNC('hour', timestamp) as hour,
  PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY (meta->>'time_ms')::NUMERIC) as p95_ms,
  PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY (meta->>'time_ms')::NUMERIC) as p99_ms,
  COUNT(*) as requests
FROM analytics
WHERE event = 'api_request'
  AND timestamp > NOW() - INTERVAL '24 hours'
GROUP BY hour
ORDER BY hour DESC;
```

**Target:** p95 <300ms, p99 <500ms  
**Alert:** p95 >500ms, p99 >1000ms

---

### 10. Error Rate

```sql
SELECT 
  DATE_TRUNC('hour', timestamp) as hour,
  COUNT(*) as total_requests,
  COUNT(*) FILTER (WHERE meta->>'status_code' >= '500') as errors_5xx,
  
  ROUND(
    COUNT(*) FILTER (WHERE meta->>'status_code' >= '500')::NUMERIC / 
    NULLIF(COUNT(*), 0) * 100,
    4
  ) as error_rate_pct
FROM analytics
WHERE event = 'api_request'
  AND timestamp > NOW() - INTERVAL '24 hours'
GROUP BY hour
ORDER BY hour DESC;
```

**Target:** <0.5%  
**Alert:** >1% (sustained 15 min)

---

## 📱 Dashboard Views

### Executive View (Weekly)
- North-Star Metric (Trend)
- Vendor Signups (Target vs Actual)
- Revenue (MRR, ARR)
- Retention (D7, D30)

### Product View (Daily)
- QSR (Search Success Rate)
- Conversion Rate (Onboarding, Checkout)
- Feature Adoption (Geo, Livefeed, 2FA)
- Top Searches (Query Intelligence)

### Engineering View (Real-Time)
- SLOs (Availability, Latency, Error Rate)
- Error Budget Burn-Rate
- Deploy Frequency & Lead Time
- Incident Count (P0/P1)

---

## 🛠️ Implementation (Metabase/Grafana)

### Metabase Setup

```bash
# Docker Compose
docker run -d -p 3000:3000 \
  -e "MB_DB_TYPE=postgres" \
  -e "MB_DB_DBNAME=kean" \
  -e "MB_DB_PORT=5432" \
  -e "MB_DB_USER=kean" \
  -e "MB_DB_PASS=..." \
  -e "MB_DB_HOST=db.supabase.co" \
  metabase/metabase
```

### Grafana + Prometheus

```yaml
# docker-compose.monitoring.yml
services:
  prometheus:
    image: prom/prometheus
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
    ports:
      - "9090:9090"
  
  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

---

## 📊 Event Naming Conventions

### Standard Events

```typescript
// Acquisition
"vendor_signup_started"
"vendor_signup_completed"
"vendor_email_verified"

// Engagement
"search"
"search_result_click"
"company_view"
"event_view"
"geo_nearest_search"
"livefeed_start"
"livefeed_click"
"portal_login"
"2fa_setup"

// Monetization
"checkout_initiated"
"checkout_completed"
"checkout_failed"
"subscription_upgraded"
"subscription_cancelled"

// Product
"product_created"
"product_published"
"ad_created"
```

**Naming Schema:** `{domain}_{action}_{status}`

---

## 🎯 Alert Rules

| Metric | Condition | Severity | Channel |
|--------|-----------|----------|---------|
| QSR | <75% for 2 days | P2 | #product |
| Error Rate | >1% for 15 min | P1 | #oncall |
| p99 Latency | >1000ms for 10 min | P1 | #backend |
| Signups | <10/week for 2 weeks | P2 | #growth |
| Conversion | <25% for 3 days | P2 | #product |
| Availability | <99.5% (month) | P0 | #oncall |

---

**Created:** 2025-10-08  
**Owner:** Product & Engineering  
**Review:** Weekly (KPI Review Meeting)

