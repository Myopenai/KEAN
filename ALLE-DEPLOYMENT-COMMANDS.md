# 🚀 KEAN Spaceship – Alle Deploy-Commands (Copy & Paste)

## ✅ STEP 1: Supabase (im Browser)

**URL:** https://supabase.com/dashboard

**Aktionen:**
1. New project → `kean-spaceship`
2. SQL Editor → Kopiere `supabase-setup.sql` → Run
3. Settings → Database → Kopiere Connection String

**Connection String Format:**
```
postgresql://postgres:[DEIN-PASSWORD]@db.abc123xyz.supabase.co:5432/postgres
```

---

## ✅ STEP 2: Environment Variables generieren

### **JWT Secret generieren:**
```powershell
# In PowerShell:
$bytes = New-Object Byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$jwtSecret = ($bytes | ForEach-Object { $_.ToString("x2") }) -join ""
Write-Host "JWT_SECRET=$jwtSecret"
```

**Oder online:** https://randomkeygen.com/ → "CodeIgniter Encryption Keys"

---

## ✅ STEP 3: Render.com Backend Deploy

**URL:** https://render.com/register

### **Configuration (Copy & Paste):**

**Name:** `kean-api`

**Build Command:**
```bash
pip install -r requirements.txt
```

**Start Command:**
```bash
uvicorn api.main:app --host 0.0.0.0 --port $PORT
```

### **Environment Variables (alle kopieren):**

```bash
# Database (von Supabase)
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres

# Auth
JWT_SECRET=[generiert von oben]
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=1440

# 2FA
TOTP_ISSUER=KEAN Spaceship

# CORS
CORS_ORIGINS=https://kean-spaceship.pages.dev

# Payments (Test = FREE!)
STRIPE_SECRET_KEY=sk_test_51...
STRIPE_PUBLISHABLE_KEY=pk_test_51...
MOLLIE_API_KEY=test_...

# Email (optional)
RESEND_API_KEY=re_...
EMAIL_FROM=KEAN <noreply@kean.example>

# Python
PYTHON_VERSION=3.11.0
PYTHONUNBUFFERED=1

# Environment
ENVIRONMENT=production
DEBUG=false
```

**Instance Type:** FREE ✅

---

## ✅ STEP 4: Cloudflare Pages Deploy

### **Commands (Copy & Paste in PowerShell):**

```powershell
# Login (einmalig)
npx wrangler login

# Deploy
npx wrangler pages deploy public --project-name=kean-spaceship
```

**Erwartete Ausgabe:**
```
✨ Success! Uploaded 8 files
✅ Deployment complete!
🌎 https://kean-spaceship.pages.dev
```

---

## ✅ STEP 5: Frontend & Backend verbinden

**Cloudflare Dashboard:**
1. Pages → `kean-spaceship`
2. Settings → Environment variables
3. Add variable:
   - **Name:** `API_BASE`
   - **Value:** `https://kean-api.onrender.com`
4. Save (Auto-Redeploy)

---

## ✅ STEP 6: Keep-Alive (Backend 24/7)

**URL:** https://cron-job.org/en/

**Configuration:**
- **Title:** `KEAN Keep-Alive`
- **URL:** `https://kean-api.onrender.com/health`
- **Schedule:** Every 10 minutes
- **Enabled:** ✅

---

## ✅ STEP 7: Testing

### **Backend-Test:**
```bash
# PowerShell:
Invoke-WebRequest -Uri "https://kean-api.onrender.com/health"

# Expected:
# StatusCode: 200
# Content: {"status":"healthy"}
```

### **Frontend-Test:**
```
Browser: https://kean-spaceship.pages.dev

Checke:
✅ Seite lädt
✅ "🛸 KEAN Spaceship" sichtbar
✅ Stats werden angezeigt
```

### **API-Docs:**
```
Browser: https://kean-api.onrender.com/docs

Swagger UI sollte erscheinen ✅
```

---

## 🎉 SUCCESS CHECKLIST

- [ ] Supabase Projekt erstellt
- [ ] SQL ausgeführt (10 Tables)
- [ ] Connection String kopiert
- [ ] Render Backend deployed
- [ ] Environment Variables gesetzt
- [ ] Cloudflare Pages deployed
- [ ] API_BASE verbunden
- [ ] Cron-Job aktiv
- [ ] Backend-Test: ✅
- [ ] Frontend-Test: ✅

---

## 📱 DEINE URLS

Nach erfolgreichem Deploy:

- 🌐 **Frontend:** https://kean-spaceship.pages.dev
- 🔧 **API Swagger:** https://kean-api.onrender.com/docs
- 🗄️ **Supabase Dashboard:** https://supabase.com/dashboard
- ⏰ **Cron-Job:** https://cron-job.org/en/members/jobs/

---

## 💰 KOSTEN

```
☁️  Cloudflare Pages:       €0/Monat
🔥 Render.com Backend:     €0/Monat
🗄️  Supabase PostgreSQL:    €0/Monat
⏰ Cron-Job.org:           €0/Monat
💳 Stripe Test:            €0/Monat
💳 Mollie Test:            €0/Monat
───────────────────────────────────
   TOTAL:                  €0/Monat ✅
```

**Keine Kreditkarte. Keine Tricks. Einfach kostenlos.** 💯

---

## 🆘 HILFE

**Problem?** Siehe:
- `DEPLOY-GUIDE-FREE.md` (vollständige Anleitung)
- `QUICK-START-FREE.md` (Kurzversion)
- `CLOUDFLARE-QUICKFIX.md` (Cloudflare-Probleme)

**Oder frag mich!** 🤖

