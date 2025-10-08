# Changelog

All notable changes to KEAN Spaceship will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added
- API-REFERENCE.md - Complete API documentation with rate limits
- CI/CD Pipeline (.github/workflows/ci.yml) - Automated testing & deployment
- SECURITY-HEADERS-CONFIG.md - Complete security configuration
- RUNBOOK.md - Operations & incident response playbook
- CHANGELOG.md - Version tracking

### Changed
- None yet

### Security
- Security headers middleware (CSP, HSTS, XSS)
- Rate limiting configuration (SlowAPI)
- Input validation strengthened (Pydantic)

---

## [2.0.0] - 2025-10-08

### Added - Enhanced Features
- Partner-Upload system (CSV/Excel → API)
- Event-Kalender with iCal export
- WebSocket-Livefeed (24/7 Space-Scan)
- Web Push notifications (VAPID)
- 2FA/TOTP authentication
- Stripe + Mollie payment integration
- Product catalog with S3/R2 storage
- Partner onboarding wizard (4-step KYC)
- Analytics tracking system
- Geo-clustering (nearest companies)

### Added - Documentation
- KEAN-PRO-COMPLETE-SUMMARY.md
- KEAN-FEATURES-OVERVIEW.md
- KEAN-SPACESHIP-ENHANCED-README.md
- DEPLOYMENT-DASHBOARD.html (interactive)
- Multiple deployment guides (Cloudflare, Render, Codespaces)

### Added - Infrastructure
- Docker Compose for Codespaces
- Supabase database schema (10 tables)
- Render.com configuration
- Cloudflare Workers/Pages setup
- Start scripts (Bash + Windows)

### Changed
- API from `main.py` to `main_updated.py` (breaking)
- Streamlit UI enhanced (`app_enhanced.py`)
- Requirements updated (`requirements_enhanced.txt`)

### Security
- JWT authentication
- Row-Level Security (RLS)
- TOTP 2FA
- Password hashing (bcrypt)
- HTTPS enforced

---

## [1.0.0] - 2025-09-15 (Initial Release)

### Added
- Basic website structure (React/TypeScript)
- Stakeholder portals (5 groups)
- Funding database
- Business matchmaking
- Event calendar
- Fuzzy search (Fuse.js)
- Multi-language support (DE/NL/EN)
- Interactive region map (OpenStreetMap)
- Impact dashboard
- Idea submission form

### Added - Documentation
- README.md
- KEAN-IMPLEMENTATION-ROADMAP.md
- KEAN-STAKEHOLDER-ANALYSE.md

### Infrastructure
- FastAPI backend skeleton
- PostgreSQL schema (basic)
- Deployment via Vercel/Netlify

---

## Migration Guide

### 1.x → 2.0

**Breaking Changes:**

1. **API Endpoint Changes:**
   ```diff
   - GET /api/companies
   + GET /companies
   
   - POST /api/auth/login
   + POST /auth/token
   ```

2. **Database Schema:**
   ```sql
   -- Run migrations:
   alembic upgrade head
   
   -- Or apply manually:
   -- supabase-setup.sql contains all changes
   ```

3. **Environment Variables:**
   ```diff
   # Added:
   + JWT_SECRET
   + STRIPE_SECRET_KEY
   + MOLLIE_API_KEY
   + VAPID_PUBLIC_KEY
   + VAPID_PRIVATE_KEY
   + S3_ENDPOINT
   ```

4. **Dependencies:**
   ```bash
   # Update requirements
   pip install -r requirements_enhanced.txt
   
   # New packages:
   # - websockets
   # - python-multipart
   # - boto3 (S3/R2)
   # - pyotp (2FA)
   # - stripe, mollie-api-python
   ```

---

## Version History

| Version | Date | Highlights |
|---------|------|------------|
| **2.0.0** | 2025-10-08 | Enhanced features, payments, 2FA |
| **1.0.0** | 2025-09-15 | Initial MVP release |
| **0.1.0** | 2025-08-01 | Alpha prototype |

---

## Upcoming (Roadmap)

### [2.1.0] - Planned Q4 2025
- [ ] Testing suite (Jest + Playwright, ≥80% coverage)
- [ ] Code splitting (kean-enhanced.tsx → components)
- [ ] Error boundaries
- [ ] Redis caching
- [ ] Alembic migrations
- [ ] i18n JSON files

### [2.2.0] - Planned Q1 2026
- [ ] Search 2.0 (PostgreSQL FTS + synonyms)
- [ ] Performance optimizations (Brotli, image optimization)
- [ ] A/B testing framework
- [ ] Advanced analytics dashboard

### [3.0.0] - Planned Q2 2026
- [ ] Microservices architecture
- [ ] GraphQL API
- [ ] Mobile app (React Native)
- [ ] ML-based recommendations

---

## Contributing

When making changes:

1. Update CHANGELOG.md in your PR
2. Follow format: Added/Changed/Deprecated/Removed/Fixed/Security
3. Link to issues/PRs
4. Update version in package.json

---

**Maintained by:** KEAN Initiative  
**License:** MIT (Code), CC BY-SA 4.0 (Content)

