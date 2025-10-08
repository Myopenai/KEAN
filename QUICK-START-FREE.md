# ⚡ KEAN Spaceship – Quick Start (100% FREE)

> **Copy & Paste. 15 Minuten. €0/Monat.**

---

## 🎯 3-Schritte-Deploy

### **1️⃣ Supabase (2 Min)**

```bash
1. https://supabase.com/dashboard → "New project"
2. Name: kean-spaceship, Region: Frankfurt
3. SQL Editor → Kopiere supabase-setup.sql → Run
4. Settings → Database → Kopiere Connection String
```

**✅ Database ready!**

---

### **2️⃣ Render.com (3 Min)**

```bash
1. https://render.com → Sign up mit GitHub
2. New → Web Service → Connect Repo
3. Config:
   - Build: pip install -r requirements.txt
   - Start: uvicorn api.main:app --host 0.0.0.0 --port $PORT
   - Instance: FREE ✅
4. Environment → Add:
   DATABASE_URL = <von Supabase>
   JWT_SECRET = <generiere: openssl rand -hex 32>
5. Create → Warte 5 Min
```

**✅ Backend ready!**

---

### **3️⃣ Cloudflare Pages (1 Min)**

```bash
npx wrangler login
npx wrangler pages deploy public --project-name=kean-spaceship
```

**✅ Frontend ready!**

---

## 🔗 Verbinden (2 Min)

```bash
# Cloudflare Dashboard → Pages → kean-spaceship
# Settings → Environment variables → Add:

API_BASE = https://kean-api.onrender.com

# Save (Auto-redeploy)
```

**✅ Alles verbunden!**

---

## ⏰ Keep-Alive (2 Min)

```bash
1. https://cron-job.org → Sign up (FREE)
2. Create cronjob:
   URL: https://kean-api.onrender.com/health
   Interval: Every 10 minutes
3. Save
```

**✅ Backend läuft 24/7!**

---

## 🎉 FERTIG!

**Deine URLs:**
- 🌐 Frontend: https://kean-spaceship.pages.dev
- 🔧 API: https://kean-api.onrender.com/docs

**Kosten: €0/Monat** ✅

---

## 🚀 Optional (später):

- 💳 **Payments:** Stripe/Mollie Test-Keys eintragen
- 📧 **E-Mail:** Resend API-Key (https://resend.com)
- 🪣 **Storage:** Cloudflare R2 (10 GB FREE)
- 📱 **Mobile:** Expo App testen

**Siehe:** DEPLOY-GUIDE-FREE.md

---

<div align="center">

**Alles kostenlos. Für immer. 💯**

[![Deploy](https://img.shields.io/badge/Deploy-FREE-success?style=for-the-badge)](https://render.com)

</div>


