# 🚨 KEAN Spaceship – Operations Runbook

**Version:** 2.0.0  
**Last Updated:** 2025-10-08  
**Oncall:** ops@kean.example

---

## 📋 Quick Reference

| Service | URL | Health Check | Logs |
|---------|-----|--------------|------|
| **Frontend** | https://kean-spaceship.pages.dev | `curl https://kean-spaceship.pages.dev` | Cloudflare Dashboard |
| **Backend API** | https://kean-api.onrender.com | `curl https://kean-api.onrender.com/health` | Render Dashboard → Logs |
| **Database** | Supabase | Supabase Dashboard → Database | Supabase → Logs |
| **Monitoring** | Sentry | https://sentry.io/kean/spaceship | Sentry Dashboard |

---

## 🎯 SLOs & Error Budgets

### Service Level Objectives

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Availability** | ≥ 99.5% | Uptime (monthly) |
| **API Latency (p95)** | < 300 ms | /analytics/vitals |
| **API Latency (p99)** | < 500 ms | /analytics/vitals |
| **Error Rate** | < 0.5% | 5xx responses / total |
| **Crash-Free Sessions** | ≥ 99.5% | Sentry |

### Error Budget

- **Monthly:** 99.5% = 3.6 hours downtime allowed
- **Weekly:** 50 minutes downtime allowed
- **Daily:** 7 minutes downtime allowed

**Alert:** When 50% of error budget consumed → escalate

---

## 🚨 Incident Response Playbook

### Severity Levels

| Level | Definition | Response Time | Escalation |
|-------|------------|---------------|------------|
| **P0 - Critical** | Complete outage | < 15 min | Immediate |
| **P1 - High** | Major feature down | < 1 hour | Within 30 min |
| **P2 - Medium** | Minor issue | < 4 hours | Next business day |
| **P3 - Low** | Cosmetic/minor | < 24 hours | N/A |

---

### P0: Complete Outage

**Symptoms:**
- ❌ Frontend unreachable (502/503)
- ❌ Backend health check fails
- ❌ Database connection lost

#### Checklist

1. **Confirm outage** (2 min)
   ```bash
   curl -I https://kean-spaceship.pages.dev
   curl -I https://kean-api.onrender.com/health
   ```

2. **Check status pages** (1 min)
   - Cloudflare: https://www.cloudflarestatus.com/
   - Render: https://status.render.com/
   - Supabase: https://status.supabase.com/

3. **Check logs** (3 min)
   - Render Dashboard → kean-api → Logs (last 100 lines)
   - Sentry → Issues (last 1 hour)

4. **Rollback if recent deploy** (5 min)
   ```bash
   # Cloudflare Pages: Dashboard → Deployments → Rollback
   # Render: Dashboard → Manual Deploy → Previous commit
   
   # Or via CLI:
   npx wrangler pages deployment list
   npx wrangler pages deployment rollback <deployment-id>
   ```

5. **Database check** (2 min)
   ```bash
   # Connect to Supabase
   psql $DATABASE_URL
   
   # Check connections
   SELECT count(*) FROM pg_stat_activity;
   
   # Check locks
   SELECT * FROM pg_locks WHERE NOT granted;
   ```

6. **Restart services** (5 min)
   ```bash
   # Render: Dashboard → Manual Deploy (force restart)
   # Or via API:
   curl -X POST "$RENDER_DEPLOY_HOOK_URL"
   ```

7. **Communicate** (ongoing)
   - Status page update
   - Slack #incidents
   - Twitter/X if customer-facing

**Total Time:** < 15 minutes

---

### P1: Backend API Slow/Timing Out

**Symptoms:**
- ⚠️ p95 latency > 1000 ms
- ⚠️ Timeouts (504)
- ⚠️ 500 errors spiking

#### Diagnostic Steps

1. **Check metrics** (2 min)
   ```bash
   # Render Dashboard → Metrics
   # - CPU usage
   # - Memory usage
   # - Request rate
   ```

2. **Database slow queries** (3 min)
   ```sql
   -- Connect to Supabase
   psql $DATABASE_URL
   
   -- Slow queries
   SELECT 
     pid, 
     now() - query_start as duration, 
     query 
   FROM pg_stat_activity 
   WHERE state = 'active' 
   ORDER BY duration DESC 
   LIMIT 10;
   
   -- Kill slow query if needed
   SELECT pg_terminate_backend(PID);
   ```

3. **Check external APIs** (2 min)
   ```bash
   # Stripe API
   curl -I https://api.stripe.com/v1/
   
   # Mollie API
   curl -I https://api.mollie.com/v2/
   ```

4. **Scale if needed** (5 min)
   ```bash
   # Render: Upgrade to Standard (€7/month)
   # Dashboard → Settings → Instance Type → Standard
   
   # Or: Add Redis caching
   ```

5. **Cache invalidation** (1 min)
   ```bash
   # Cloudflare Workers KV
   npx wrangler kv:key delete --binding=CACHE "companies"
   ```

**Total Time:** < 1 hour

---

### P1: Database Connection Exhausted

**Symptoms:**
- ❌ `FATAL: remaining connection slots reserved`
- ❌ API returns 500 "Database unavailable"

#### Fix

1. **Check active connections** (1 min)
   ```sql
   SELECT count(*) FROM pg_stat_activity;
   SELECT max_connections FROM pg_settings WHERE name = 'max_connections';
   ```

2. **Kill idle connections** (2 min)
   ```sql
   -- Kill connections idle > 10 min
   SELECT pg_terminate_backend(pid)
   FROM pg_stat_activity
   WHERE state = 'idle'
     AND state_change < now() - interval '10 minutes'
     AND pid <> pg_backend_pid();
   ```

3. **Upgrade connection pool** (5 min)
   ```python
   # api/main.py
   from sqlalchemy import create_engine
   
   engine = create_engine(
       DATABASE_URL,
       pool_size=20,          # Increase from 10
       max_overflow=10,       # Increase from 5
       pool_timeout=30,
       pool_recycle=3600,
       pool_pre_ping=True
   )
   ```

4. **Long-term fix** (later)
   - Upgrade Supabase plan (more connections)
   - Add PgBouncer (connection pooling)

---

### P2: Payment Webhook Failures

**Symptoms:**
- ⚠️ Stripe/Mollie webhooks returning 500
- ⚠️ Payments stuck in "pending"

#### Fix

1. **Check webhook logs** (2 min)
   ```bash
   # Render: Logs → Filter by "/payments/stripe/webhook"
   # Look for errors
   ```

2. **Verify webhook signature** (3 min)
   ```python
   # api/routers/payments.py
   import stripe
   
   try:
       event = stripe.Webhook.construct_event(
           payload=request.body,
           sig_header=request.headers['Stripe-Signature'],
           secret=os.getenv('STRIPE_WEBHOOK_SECRET')
       )
   except ValueError:
       # Invalid payload
       raise HTTPException(400)
   except stripe.error.SignatureVerificationError:
       # Invalid signature
       raise HTTPException(400)
   ```

3. **Replay webhook** (1 min)
   ```bash
   # Stripe Dashboard → Webhooks → Recent Events → Resend
   ```

4. **Manual status update** (5 min)
   ```sql
   -- If payment actually succeeded (verify in Stripe Dashboard):
   UPDATE payments 
   SET status = 'succeeded', updated_at = NOW()
   WHERE external_id = 'pi_xyz...' AND status = 'pending';
   ```

---

## 🔄 Deployment Procedures

### Standard Deployment

1. **Pre-Deploy Checks** (5 min)
   ```bash
   # Run tests locally
   npm run test
   pytest tests/
   
   # Check migrations
   alembic check
   
   # Lint
   npm run lint
   black --check api/
   ```

2. **Deploy** (automatic via CI/CD)
   ```bash
   git push origin main
   
   # GitHub Actions runs:
   # - Lint
   # - Tests
   # - Build
   # - Deploy to Cloudflare Pages
   # - Trigger Render deployment
   ```

3. **Post-Deploy Verification** (5 min)
   ```bash
   # Wait for deploy (check GitHub Actions)
   
   # Smoke tests
   curl https://kean-api.onrender.com/health
   curl https://kean-spaceship.pages.dev
   
   # Test critical paths
   curl https://kean-api.onrender.com/companies?limit=1
   curl https://kean-api.onrender.com/events?limit=1
   ```

4. **Monitor** (15 min after)
   - Sentry: Watch for new errors
   - Render Metrics: CPU/Memory normal?
   - User reports: Any complaints?

---

### Database Migration

1. **Create migration** (local)
   ```bash
   alembic revision --autogenerate -m "add_column_xyz"
   ```

2. **Test migration** (local)
   ```bash
   # Create test DB
   createdb kean_test
   export DATABASE_URL=postgresql://localhost/kean_test
   
   # Run migration
   alembic upgrade head
   
   # Test rollback
   alembic downgrade -1
   alembic upgrade head
   ```

3. **Deploy migration** (production)
   ```bash
   # SSH into server OR use Render Shell
   
   # Backup database first!
   pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql
   
   # Run migration
   alembic upgrade head
   
   # Verify
   alembic current
   ```

4. **Rollback plan**
   ```bash
   # If migration fails:
   alembic downgrade -1
   
   # Restore from backup (worst case):
   psql $DATABASE_URL < backup_20251008_120000.sql
   ```

---

### Emergency Rollback

**If production is broken after deploy:**

1. **Cloudflare Pages** (30 seconds)
   ```bash
   # Dashboard → Deployments → Previous → Rollback
   # Or CLI:
   npx wrangler pages deployment list
   npx wrangler pages deployment rollback <previous-deployment-id>
   ```

2. **Render Backend** (2 minutes)
   ```bash
   # Dashboard → Manual Deploy → Select previous commit SHA
   # Or trigger via webhook:
   curl -X POST "$RENDER_DEPLOY_HOOK_URL"
   ```

3. **Database** (5 minutes)
   ```bash
   # Only if migration caused issue:
   alembic downgrade <previous-revision>
   ```

---

## 📊 Monitoring & Alerts

### Key Metrics to Watch

#### Real-Time (Sentry)
- Error rate (5xx responses)
- Crash-free session rate
- P95/P99 latency

#### Daily (Custom Dashboard)
- User signups (vendors)
- Search success rate (≥ 85%)
- Payment conversion rate (≥ 2.5%)
- WebSocket connections (concurrent)

#### Weekly
- Database size growth
- Storage usage (R2)
- API quota usage (external APIs)

---

### Alert Configuration

```yaml
# Sentry Alert Rules (example)

- name: High Error Rate
  condition: error_rate > 5% over 5 minutes
  severity: P1
  notify: #oncall Slack

- name: API Latency Spike
  condition: p95_latency > 500ms over 10 minutes
  severity: P1
  notify: #oncall Slack

- name: Payment Failures
  condition: payment_failed_count > 10 over 1 hour
  severity: P1
  notify: #payments Slack

- name: Database Connections High
  condition: db_connections > 80% of max
  severity: P2
  notify: #backend Slack
```

---

## 🔧 Common Maintenance Tasks

### Weekly

- [ ] Review Sentry errors (unresolved)
- [ ] Check dependency updates (Dependabot PRs)
- [ ] Review security audit logs
- [ ] Backup verification (restore test)

### Monthly

- [ ] Review rate limit logs (adjust if needed)
- [ ] Database vacuum & analyze
- [ ] Certificate expiry check (Let's Encrypt)
- [ ] Review & prune old analytics data (> 90 days)

### Quarterly

- [ ] Security audit (external)
- [ ] Penetration test
- [ ] Disaster recovery drill
- [ ] Secrets rotation (JWT, API keys)

---

## 🗄️ Backup & Recovery

### Database Backups

**Automated (Supabase):**
- Daily backups (retained 7 days on FREE tier)
- Point-in-time recovery (upgrade to Pro)

**Manual Backup:**
```bash
# Full dump
pg_dump $DATABASE_URL > kean_backup_$(date +%Y%m%d).sql

# Compressed
pg_dump $DATABASE_URL | gzip > kean_backup_$(date +%Y%m%d).sql.gz

# Schema only
pg_dump --schema-only $DATABASE_URL > kean_schema_$(date +%Y%m%d).sql
```

**Restore:**
```bash
# From backup
psql $DATABASE_URL < kean_backup_20251008.sql

# From compressed
gunzip -c kean_backup_20251008.sql.gz | psql $DATABASE_URL
```

---

### Storage Backups (R2)

```bash
# Sync R2 to local backup
aws s3 sync s3://kean-products ./backups/r2/ \
  --endpoint-url https://abc123.r2.cloudflarestorage.com

# Restore
aws s3 sync ./backups/r2/ s3://kean-products \
  --endpoint-url https://abc123.r2.cloudflarestorage.com
```

---

## 🔍 Debugging Procedures

### Frontend Not Loading

1. **Check Cloudflare**
   ```bash
   curl -I https://kean-spaceship.pages.dev
   # Status: 200 = OK, 5xx = Down
   ```

2. **Check DNS**
   ```bash
   nslookup kean-spaceship.pages.dev
   dig kean-spaceship.pages.dev
   ```

3. **Check browser console** (F12)
   - CSP violations?
   - CORS errors?
   - JavaScript errors?

4. **Check Cloudflare Analytics**
   - Dashboard → Pages → kean-spaceship → Analytics
   - Unusual traffic patterns?

---

### Backend API Errors

1. **Check health endpoint**
   ```bash
   curl https://kean-api.onrender.com/health
   # Expected: {"status":"healthy","timestamp":"..."}
   ```

2. **Check recent logs**
   ```bash
   # Render Dashboard → Logs → Last 100 lines
   # Look for:
   # - Database connection errors
   # - Unhandled exceptions
   # - Memory errors (OOM)
   ```

3. **Check Sentry**
   ```bash
   # https://sentry.io/kean/spaceship/issues/
   # Filter: Last 1 hour, Unresolved
   ```

4. **Check database**
   ```sql
   -- Active queries
   SELECT * FROM pg_stat_activity WHERE state = 'active';
   
   -- Database size
   SELECT pg_size_pretty(pg_database_size('postgres'));
   
   -- Table sizes
   SELECT 
     schemaname,
     tablename,
     pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
   FROM pg_tables
   WHERE schemaname = 'public'
   ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
   LIMIT 10;
   ```

---

### WebSocket Connection Issues

1. **Test connection**
   ```javascript
   const ws = new WebSocket('wss://kean-api.onrender.com/ws/live');
   ws.onerror = (error) => console.error('WebSocket error:', error);
   ws.onopen = () => console.log('Connected!');
   ```

2. **Check active connections** (backend)
   ```python
   # In websocket.py
   print(f"Active connections: {len(manager.active_connections)}")
   ```

3. **Check Render logs**
   - Filter for "WebSocket" or "ws/live"
   - Look for disconnections, errors

---

### Payment Processing Stuck

1. **Check Stripe Dashboard**
   - https://dashboard.stripe.com/payments
   - Find payment by ID
   - Check status & logs

2. **Check Mollie Dashboard**
   - https://www.mollie.com/dashboard/payments
   - Find payment by ID

3. **Check database**
   ```sql
   SELECT * FROM payments 
   WHERE status = 'pending' 
     AND created_at < NOW() - INTERVAL '1 hour'
   ORDER BY created_at DESC;
   ```

4. **Webhook retry**
   ```bash
   # Stripe: Dashboard → Webhooks → Event → Resend
   # Mollie: Automatically retries
   ```

5. **Manual update** (if confirmed paid)
   ```sql
   UPDATE payments
   SET status = 'succeeded', updated_at = NOW()
   WHERE id = 'uuid-here';
   ```

---

## 📈 Performance Optimization

### Database Optimization

**Analyze slow queries:**
```sql
-- Enable logging (Supabase: already enabled)
SELECT * FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;

-- Missing indices
SELECT schemaname, tablename, attname
FROM pg_stats
WHERE correlation < 0.1
  AND n_distinct > 100;

-- Bloat check
SELECT schemaname, tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

**Vacuum & Analyze:**
```sql
VACUUM ANALYZE companies;
VACUUM ANALYZE events;
VACUUM ANALYZE analytics;
```

---

### Cache Warming

```bash
# Warm up common queries after deploy
curl https://kean-api.onrender.com/companies?limit=100
curl https://kean-api.onrender.com/events?limit=100
curl https://kean-api.onrender.com/funding
```

---

## 🔐 Security Incidents

### Suspected Breach

1. **Immediately:**
   - Rotate all secrets (JWT, DB password, API keys)
   - Force logout all users
   - Enable maintenance mode

2. **Investigate:**
   - Check security audit logs
   - Review Sentry errors
   - Check unusual API activity

3. **Communicate:**
   - DSGVO requires notification within 72 hours
   - Inform affected users
   - Report to authorities if needed

---

### DDoS Attack

1. **Identify pattern:**
   - Cloudflare Analytics → Traffic spike?
   - Single IP or distributed?

2. **Enable Cloudflare protection:**
   - Dashboard → Security → DDoS
   - Enable "I'm Under Attack" mode

3. **Block malicious IPs:**
   ```bash
   # Cloudflare Firewall Rules
   # IP: X.X.X.X → Block
   ```

4. **Rate limiting:**
   - Tighten rate limits temporarily
   - Add CAPTCHA for suspicious traffic

---

## 📞 Escalation Contacts

| Role | Name | Contact | Timezone |
|------|------|---------|----------|
| **Oncall Engineer** | (Rotation) | oncall@kean.example | CET/CEST |
| **Lead Developer** | TBD | lead@kean.example | CET/CEST |
| **DevOps** | TBD | devops@kean.example | CET/CEST |
| **Security** | TBD | security@kean.example | CET/CEST |
| **Product Owner** | TBD | product@kean.example | CET/CEST |

---

## 📚 Additional Resources

- **Architecture:** KEAN-PROJECT-ANALYSE-UND-VERBESSERUNGEN.md
- **API Reference:** API-REFERENCE.md
- **Security:** SECURITY-HEADERS-CONFIG.md
- **Deployment:** DEPLOY-GUIDE-FREE.md
- **Feature Docs:** KEAN-PRO-COMPLETE-SUMMARY.md

---

## 🆘 Emergency Commands (Quick Reference)

```bash
# Health checks
curl https://kean-api.onrender.com/health
curl https://kean-spaceship.pages.dev

# Restart backend (Render)
curl -X POST "$RENDER_DEPLOY_HOOK_URL"

# Rollback frontend (Cloudflare)
npx wrangler pages deployment list
npx wrangler pages deployment rollback <id>

# Database connection count
psql $DATABASE_URL -c "SELECT count(*) FROM pg_stat_activity;"

# Kill slow queries
psql $DATABASE_URL -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state='active' AND query_start < now() - interval '5 minutes';"

# Clear cache (Cloudflare KV)
npx wrangler kv:key delete --binding=CACHE "companies"

# Check Sentry
open https://sentry.io/kean/spaceship/issues/

# Trigger deploy
git push origin main
```

---

**Oncall Rotation:** Weekly (Monday 00:00 CET)  
**Post-Incident Review:** Within 48 hours of P0/P1  
**Runbook Updates:** After each major incident

