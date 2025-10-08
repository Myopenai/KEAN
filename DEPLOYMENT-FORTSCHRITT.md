# 🚀 KEAN Spaceship – Deployment Fortschritt

**Stand:** 2025-10-08  
**Projekt:** KEAN Regionalplattform (Kleve · Emmerich · Arnhem · Nijmegen)  
**Ziel:** 100% kostenloses Production-Deployment (€0/Monat)

---

## ✅ BEREITS ERLEDIGT

### **1. Projektstruktur erstellt** ✅
- ✅ Alle Dateien erstellt (API, Frontend, Docs)
- ✅ SQL-Schema vorbereitet (`supabase-setup.sql`)
- ✅ Render.com Config (`render.yaml`)
- ✅ Cloudflare Config (`wrangler.jsonc`)
- ✅ Environment Template (`env.template`)
- ✅ Deployment-Guides erstellt

### **2. Supabase Database** ✅ (IN ARBEIT)
- ✅ Supabase Projekt erstellt: `fbrllqlnwipeonxbkjvf`
- ✅ SQL Editor geöffnet
- 🔄 **AKTUELL:** SQL-Script ausführen
- ⏳ **NÄCHSTER SCHRITT:** Connection String kopieren

**Projekt-URL:**  
https://supabase.com/dashboard/project/fbrllqlnwipeonxbkjvf

**SQL Editor:**  
https://supabase.com/dashboard/project/fbrllqlnwipeonxbkjvf/sql/d6867f59-b1c5-4479-9b73-7bcacee9007e

---

## ⏳ NOCH ZU TUN

### **3. Supabase Connection String** ⏳ NEXT
**Geschätzte Zeit:** 2 Minuten

**Aktionen:**
1. Settings → Database → Connection string → URI
2. Kopiere String (Format: `postgresql://postgres:[PASSWORD]@db.fbrllqlnwipeonxbkjvf.supabase.co:5432/postgres`)
3. Ersetze `[PASSWORD]` mit deinem echten Passwort
4. Speichere in `.env` Datei:
   ```
   DATABASE_URL=postgresql://postgres:DEIN-PASSWORD@db.fbrllqlnwipeonxbkjvf.supabase.co:5432/postgres
   ```

**Wichtig:**
- ⚠️ Passwort nicht vergessen!
- ⚠️ String komplett kopieren (inkl. `:5432/postgres`)

---

### **4. Environment Variables erstellen** ⏳
**Geschätzte Zeit:** 5 Minuten

**Aktionen:**
1. Kopiere `env.template` zu `.env`
2. Fülle aus:

```bash
# Database (von Supabase oben)
DATABASE_URL=postgresql://postgres:PASSWORT@db.fbrllqlnwipeonxbkjvf.supabase.co:5432/postgres

# JWT Secret (generieren)
JWT_SECRET=[siehe Command unten]

# Stripe Test Keys (kostenlos!)
STRIPE_SECRET_KEY=sk_test_... [von https://dashboard.stripe.com/test/apikeys]
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Mollie Test Key (kostenlos!)
MOLLIE_API_KEY=test_... [von https://www.mollie.com/dashboard/developers/api-keys]

# CORS
CORS_ORIGINS=https://kean-spaceship.pages.dev
```

**JWT Secret generieren:**
```powershell
# PowerShell Command:
$bytes = New-Object Byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); $jwtSecret = ($bytes | ForEach-Object { $_.ToString("x2") }) -join ""; Write-Host "JWT_SECRET=$jwtSecret"
```

**Oder online:** https://randomkeygen.com/ → "CodeIgniter Encryption Keys"

---

### **5. Render.com Backend Deploy** ⏳
**Geschätzte Zeit:** 10 Minuten

**URL:** https://render.com/register

**Schritte:**
1. Sign up mit GitHub (keine Kreditkarte!)
2. Dashboard → "New +" → "Web Service"
3. "Connect Repository" → Dein KEAN Repo wählen
4. Configuration:
   - **Name:** `kean-api`
   - **Runtime:** Python 3
   - **Region:** Frankfurt
   - **Branch:** main
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn api.main:app --host 0.0.0.0 --port $PORT`
   - **Instance Type:** **FREE** ✅

5. **Advanced** → Environment Variables (aus `.env` kopieren):
   - DATABASE_URL
   - JWT_SECRET
   - JWT_ALGORITHM=HS256
   - JWT_EXPIRE_MINUTES=1440
   - TOTP_ISSUER=KEAN Spaceship
   - CORS_ORIGINS=https://kean-spaceship.pages.dev
   - STRIPE_SECRET_KEY=sk_test_...
   - MOLLIE_API_KEY=test_...
   - PYTHON_VERSION=3.11.0
   - PYTHONUNBUFFERED=1
   - ENVIRONMENT=production
   - DEBUG=false

6. "Create Web Service"
7. Warte 5-10 Minuten auf Deploy
8. Kopiere Backend-URL: `https://kean-api.onrender.com`

**Wichtig:**
- ⚠️ Instance Type: **FREE** wählen!
- ⚠️ Alle Environment Variables eintragen
- ⚠️ Backend-URL speichern für nächsten Schritt

---

### **6. Cloudflare Pages Frontend Deploy** ⏳
**Geschätzte Zeit:** 5 Minuten

**Commands (PowerShell):**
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

**Wichtig:**
- ⚠️ Node.js muss installiert sein (https://nodejs.org)
- ⚠️ Frontend-URL speichern: `https://kean-spaceship.pages.dev`

---

### **7. Frontend & Backend verbinden** ⏳
**Geschätzte Zeit:** 2 Minuten

**Cloudflare Dashboard:**
1. https://dash.cloudflare.com
2. Pages → `kean-spaceship`
3. Settings → Environment variables
4. Add variable:
   - **Name:** `API_BASE`
   - **Value:** `https://kean-api.onrender.com`
5. Save (Auto-Redeploy startet)

---

### **8. Keep-Alive Cron-Job** ⏳
**Geschätzte Zeit:** 3 Minuten

**URL:** https://cron-job.org/en/

**Schritte:**
1. Sign up (kostenlos, E-Mail)
2. Dashboard → "Create cronjob"
3. Configuration:
   - **Title:** `KEAN Keep-Alive`
   - **URL:** `https://kean-api.onrender.com/health`
   - **Schedule:** Every 10 minutes
   - **Enabled:** ✅
4. Save

**Wichtig:**
- ⚠️ Verhindert Auto-Sleep von Render FREE Tier
- ⚠️ Backend bleibt 24/7 wach

---

### **9. Testing & Verification** ⏳
**Geschätzte Zeit:** 5 Minuten

**Backend-Test:**
```powershell
Invoke-WebRequest -Uri "https://kean-api.onrender.com/health"
```

**Frontend-Test:**
```
Browser: https://kean-spaceship.pages.dev
```

**API-Docs:**
```
Browser: https://kean-api.onrender.com/docs
```

**Checklist:**
- [ ] Backend antwortet (Status 200)
- [ ] Frontend lädt
- [ ] Swagger UI erscheint
- [ ] Login funktioniert (Test-User erstellen)

---

## 📊 FORTSCHRITTS-ÜBERSICHT

```
GESAMT-FORTSCHRITT: 20% ███░░░░░░░░░░░░

SCHRITTE:
✅ 1. Projektstruktur          [ERLEDIGT]
🔄 2. Supabase Database        [IN ARBEIT - 80%]
⏳ 3. Connection String        [OFFEN]
⏳ 4. Environment Variables    [OFFEN]
⏳ 5. Render Backend Deploy    [OFFEN]
⏳ 6. Cloudflare Pages         [OFFEN]
⏳ 7. Frontend <-> Backend     [OFFEN]
⏳ 8. Keep-Alive Cron          [OFFEN]
⏳ 9. Testing                  [OFFEN]
```

**Zeit gesamt:** ~45 Minuten  
**Zeit investiert:** ~10 Minuten  
**Zeit verbleibend:** ~35 Minuten

---

## 🗂️ WICHTIGE INFORMATIONEN

### **Dein Supabase Projekt:**
- **Projekt-ID:** `fbrllqlnwipeonxbkjvf`
- **Region:** Europe West (Frankfurt) (vermutlich)
- **Dashboard:** https://supabase.com/dashboard/project/fbrllqlnwipeonxbkjvf

### **SQL-Datei:**
- **Pfad:** `C:\Users\PhotoStudio4\OneDrive - RIBW Nijmegen & Rivierenland\Documenten\KEAN\supabase-setup.sql`
- **Größe:** 15 KB (490 Zeilen)
- **Inhalt:** 10 Tables, 20+ Indices, Demo-Daten

### **Zu verwendende URLs (später):**
- **Frontend:** `https://kean-spaceship.pages.dev` (nach Deploy)
- **Backend:** `https://kean-api.onrender.com` (nach Deploy)

---

## 📚 HILFREICHE DATEIEN

**Vollständige Anleitungen:**
- `DEPLOY-GUIDE-FREE.md` (35 KB) - Kompletter Guide mit Screenshots-Beschreibung
- `QUICK-START-FREE.md` (2 KB) - Schnellversion
- `ALLE-DEPLOYMENT-COMMANDS.md` (5 KB) - Alle Commands zum Kopieren
- `FREE-TIER-DEPLOYMENT.md` (25 KB) - Architektur-Übersicht

**Interaktiv:**
- `DEPLOYMENT-DASHBOARD.html` (im Browser öffnen)

**Config-Dateien:**
- `render.yaml` - Render.com Configuration
- `env.template` - Environment Variables Template
- `wrangler.jsonc` - Cloudflare Configuration

---

## 🔐 SECRETS DIE DU BRAUCHST

### **Bereits vorhanden:**
- ✅ Supabase Connection String (gleich kopieren)
- ✅ Supabase Projekt-ID: `fbrllqlnwipeonxbkjvf`

### **Noch zu beschaffen:**

**JWT Secret (generieren):**
```powershell
$bytes = New-Object Byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); $jwtSecret = ($bytes | ForEach-Object { $_.ToString("x2") }) -join ""; Write-Host "JWT_SECRET=$jwtSecret"
```

**Stripe (FREE Test Keys):**
- URL: https://dashboard.stripe.com/test/apikeys
- Secret Key: `sk_test_...`
- Publishable Key: `pk_test_...`

**Mollie (FREE Test Key):**
- URL: https://www.mollie.com/dashboard/developers/api-keys
- Test Key: `test_...`

**Resend (Optional, FREE 3k/Monat):**
- URL: https://resend.com/api-keys
- API Key: `re_...`

---

## 🎯 NÄCHSTER SCHRITT (wenn du weitermachst)

### **SOFORT NACH SQL-RUN:**

1. **In Supabase:** Settings → Database → Connection string → URI kopieren
2. **Format:** `postgresql://postgres:PASSWORT@db.fbrllqlnwipeonxbkjvf.supabase.co:5432/postgres`
3. **Speichern in:** `.env` Datei (erstelle aus `env.template`)

### **DANN:**

4. **JWT Secret generieren** (siehe Command oben)
5. **Render.com Backend deployen** (siehe Schritt 5)
6. **Cloudflare Pages deployen** (siehe Schritt 6)

---

## 💾 WIEDEREINSTIEG (später)

**Wenn du später weitermachen willst:**

1. Öffne diese Datei: `DEPLOYMENT-FORTSCHRITT.md`
2. Schaue "NOCH ZU TUN" Section
3. Folge den Schritten ab dort
4. Alle URLs & IDs sind hier gespeichert
5. Alle Commands sind copy & paste ready

**Oder:**
- Öffne `ALLE-DEPLOYMENT-COMMANDS.md` für alle Commands
- Öffne `DEPLOY-GUIDE-FREE.md` für vollständige Anleitung
- Öffne `DEPLOYMENT-DASHBOARD.html` im Browser (interaktiv)

---

## 📞 SUPPORT

**Bei Problemen:**
1. Check `DEPLOY-GUIDE-FREE.md` → Troubleshooting Section
2. Prüfe Logs in Render.com Dashboard
3. Teste einzelne Endpoints in Swagger

**Common Issues:**
- **PostGIS Error:** ✅ GELÖST (earthdistance Extension hinzugefügt)
- **CORS Error:** Check `CORS_ORIGINS` in Environment Variables
- **Backend schläft:** Cron-Job aktivieren (Schritt 8)
- **Frontend 404:** Check `API_BASE` in Cloudflare Environment

---

## 💰 KOSTEN-ÜBERSICHT

```
Service                  Status      Kosten/Monat
────────────────────────────────────────────────
Supabase PostgreSQL      ✅ Aktiv    €0
Render.com Backend       ⏳ Offen    €0
Cloudflare Pages         ⏳ Offen    €0
Cron-Job.org             ⏳ Offen    €0
Stripe (Test Mode)       ⏳ Offen    €0
Mollie (Test Mode)       ⏳ Offen    €0
────────────────────────────────────────────────
TOTAL                               €0/Monat ✅
```

---

## 🎯 QUICK RESTART COMMANDS

**Wenn du später weitermachst:**

```powershell
# 1. Öffne Projekt-Ordner
cd "C:\Users\PhotoStudio4\OneDrive - RIBW Nijmegen & Rivierenland\Documenten\KEAN"

# 2. Lese Fortschritt
notepad DEPLOYMENT-FORTSCHRITT.md

# 3. Öffne Browser-Links:
# - Supabase: https://supabase.com/dashboard/project/fbrllqlnwipeonxbkjvf
# - Render: https://render.com
# - Cloudflare: https://dash.cloudflare.com

# 4. Folge "NOCH ZU TUN" Section
```

---

## 📋 KOMPLETTE CHECKLISTE

### **Phase 1: Database (Supabase)**
- [x] Account erstellt
- [x] Projekt erstellt (`fbrllqlnwipeonxbkjvf`)
- [x] SQL Editor geöffnet
- [ ] SQL-Script ausgeführt (supabase-setup.sql)
- [ ] Connection String kopiert
- [ ] Supabase URL kopiert
- [ ] Supabase Key kopiert

### **Phase 2: Backend (Render.com)**
- [ ] Account erstellt
- [ ] Repository connected
- [ ] Build Command konfiguriert
- [ ] Start Command konfiguriert
- [ ] Environment Variables gesetzt
- [ ] Deploy gestartet
- [ ] Backend-URL kopiert
- [ ] Health-Check erfolgreich

### **Phase 3: Frontend (Cloudflare Pages)**
- [ ] Wrangler login
- [ ] Pages deployed
- [ ] Frontend-URL kopiert
- [ ] Environment Variable (API_BASE) gesetzt

### **Phase 4: Keep-Alive**
- [ ] Cron-Job.org Account
- [ ] Cronjob erstellt
- [ ] Schedule: Every 10 minutes
- [ ] Cronjob aktiviert

### **Phase 5: Testing**
- [ ] Backend-Health-Check: OK
- [ ] Frontend lädt
- [ ] API-Docs erreichbar
- [ ] Test-User erstellt
- [ ] Test-Login erfolgreich

---

## 🆘 WENN PROBLEME AUFTRETEN

### **Problem: SQL-Fehler in Supabase**

**Aktuelle Lösung:**
- ✅ earthdistance Extension hinzugefügt (Zeile 10-11)
- ✅ Korrigiertes SQL in `supabase-setup.sql`

**Falls andere Fehler:**
1. Kopiere Fehlermeldung
2. Google: "Supabase [ERROR-MESSAGE]"
3. Oder: Überspringe problematischen Index, Rest funktioniert trotzdem

### **Problem: Render Deploy schlägt fehl**

**Check:**
1. Logs in Render Dashboard ansehen
2. Prüfe: `requirements.txt` existiert
3. Prüfe: Python-Version korrekt (3.11)

### **Problem: Cloudflare Deploy-Fehler**

**Lösung:**
```powershell
# Nur Pages deployen (ohne Worker):
npx wrangler pages deploy public --project-name=kean-spaceship
```

---

## 📅 ZEITPLAN

**Optimal:** Alles in 1 Session (45 Min)

**Realistisch:** 
- Session 1 (heute): Database + Backend (25 Min)
- Session 2 (später): Frontend + Testing (20 Min)

**Flexibel:**
- Jederzeit pausieren
- Diese Datei zeigt wo du bist
- Alle URLs & Commands gespeichert

---

## 🎉 ERFOLGS-KRITERIEN

**Deployment ist erfolgreich wenn:**

✅ **Backend erreichbar:**
```
https://kean-api.onrender.com/health
→ {"status":"healthy"}
```

✅ **Frontend erreichbar:**
```
https://kean-spaceship.pages.dev
→ Seite lädt, "🛸 KEAN Spaceship" sichtbar
```

✅ **Swagger UI funktioniert:**
```
https://kean-api.onrender.com/docs
→ Interactive API Docs
```

✅ **Database verbunden:**
```
GET /companies → [Liste von Unternehmen]
GET /events → [Liste von Events]
```

---

## 📖 WEITERFÜHRENDE DOKUMENTATION

**Nach erfolgreichem Deployment:**
- `KEAN-PRO-COMPLETE-SUMMARY.md` - Alle Features erklärt
- `KEAN-STAKEHOLDER-ANALYSE.md` - Für wen ist KEAN?
- `KEAN-IMPLEMENTATION-ROADMAP.md` - Langfrist-Planung

**Bei Fragen:**
- `CLOUDFLARE-QUICKFIX.md` - Cloudflare-Probleme
- `FREE-TIER-DEPLOYMENT.md` - Architektur-Details

---

<div align="center">

## 💪 Du schaffst das!

**Stand:** Database Setup läuft  
**Nächster Schritt:** SQL-Script in Supabase ausführen  
**Zeit bis Live:** ~35 Minuten

**Alle Infos sind hier. Jederzeit pausieren & weitermachen möglich!** ✅

</div>

---

**Letzte Aktualisierung:** 2025-10-08 (beim SQL-Run)  
**Nächste Aktualisierung:** Nach Render Backend Deploy

