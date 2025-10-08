#!/bin/bash

# ========================================
# KEAN Spaceship - 100% FREE Deployment
# Total Cost: €0/Monat
# ========================================

set -e  # Exit on error

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}"
cat << "EOF"
  _  _____ ___    _   _   
 | |/ / __| _ \  /_\ | |  
 | ' <| _||   / / _ \| |_ 
 |_|\_\___|_|_\/_/ \_\____|
                           
 100% FREE Deployment 🚀
EOF
echo -e "${NC}"

# ========================================
# 1. CHECK PREREQUISITES
# ========================================

echo -e "${BLUE}📋 Checking prerequisites...${NC}"

# Check if files exist
if [ ! -f "supabase-setup.sql" ]; then
  echo -e "${RED}❌ supabase-setup.sql not found${NC}"
  exit 1
fi

if [ ! -f "render.yaml" ]; then
  echo -e "${RED}❌ render.yaml not found${NC}"
  exit 1
fi

if [ ! -f "env.template" ]; then
  echo -e "${RED}❌ env.template not found${NC}"
  exit 1
fi

echo -e "${GREEN}✅ All files present${NC}"

# ========================================
# 2. SETUP .ENV
# ========================================

echo ""
echo -e "${BLUE}⚙️  Step 1: Environment Setup${NC}"
echo "----------------------------------------"

if [ ! -f ".env" ]; then
  echo -e "${YELLOW}Creating .env from template...${NC}"
  cp env.template .env
  echo -e "${GREEN}✅ .env created${NC}"
  echo ""
  echo -e "${YELLOW}⚠️  WICHTIG: Fülle .env mit deinen Werten aus!${NC}"
  echo ""
  echo "Erforderlich:"
  echo "  1. DATABASE_URL (von Supabase)"
  echo "  2. JWT_SECRET (generiere mit: openssl rand -hex 32)"
  echo "  3. STRIPE_SECRET_KEY (von https://dashboard.stripe.com/test/apikeys)"
  echo "  4. MOLLIE_API_KEY (von https://www.mollie.com/dashboard/developers/api-keys)"
  echo ""
  read -p "Drücke Enter wenn .env ausgefüllt ist..."
else
  echo -e "${GREEN}✅ .env already exists${NC}"
fi

# ========================================
# 3. SUPABASE DATABASE
# ========================================

echo ""
echo -e "${BLUE}🗄️  Step 2: Supabase Database Setup${NC}"
echo "----------------------------------------"

echo ""
echo "Anleitung:"
echo "  1. Gehe zu: https://supabase.com/dashboard"
echo "  2. Klicke 'New project' (KEINE Kreditkarte nötig!)"
echo "  3. Erstelle Projekt:"
echo "     - Name: kean-spaceship"
echo "     - Database Password: (generieren & speichern)"
echo "     - Region: Europe West (Frankfurt)"
echo "  4. Warte 2 Minuten bis Projekt ready"
echo ""
read -p "Projekt erstellt? (y/n): " supabase_ready

if [ "$supabase_ready" = "y" ]; then
  echo ""
  echo "  5. Öffne: SQL Editor"
  echo "  6. Klicke 'New query'"
  echo "  7. Kopiere Inhalt von: supabase-setup.sql"
  echo "  8. Klicke 'Run'"
  echo ""
  echo -e "${BLUE}Öffne supabase-setup.sql zum Kopieren...${NC}"
  
  if command -v code &> /dev/null; then
    code supabase-setup.sql
  elif command -v notepad &> /dev/null; then
    notepad supabase-setup.sql
  else
    cat supabase-setup.sql
  fi
  
  echo ""
  read -p "SQL ausgeführt? (y/n): " sql_done
  
  if [ "$sql_done" = "y" ]; then
    echo -e "${GREEN}✅ Supabase Database setup complete${NC}"
    
    echo ""
    echo "  9. Kopiere Connection String:"
    echo "     Settings → Database → Connection string"
    echo "     Format: postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres"
    echo ""
    read -p "Drücke Enter zum Fortfahren..."
  fi
fi

# ========================================
# 4. CLOUDFLARE PAGES (Frontend)
# ========================================

echo ""
echo -e "${BLUE}☁️  Step 3: Cloudflare Pages Deployment${NC}"
echo "----------------------------------------"

# Check if wrangler is installed
if ! command -v npx &> /dev/null; then
  echo -e "${RED}❌ Node.js/npm not found${NC}"
  echo "Install from: https://nodejs.org"
  exit 1
fi

echo ""
echo "Deploying Web Shell to Cloudflare Pages..."
echo ""

read -p "Deploy jetzt? (y/n): " deploy_pages

if [ "$deploy_pages" = "y" ]; then
  # Login
  echo -e "${BLUE}Logging in to Cloudflare...${NC}"
  npx wrangler login
  
  # Build
  echo -e "${BLUE}Building Web Shell...${NC}"
  mkdir -p public/static/{css,js,icons}
  
  # Deploy
  echo -e "${BLUE}Deploying to Cloudflare Pages...${NC}"
  npx wrangler pages deploy public --project-name=kean-spaceship
  
  echo ""
  echo -e "${GREEN}✅ Frontend deployed!${NC}"
  echo -e "${BLUE}URL: https://kean-spaceship.pages.dev${NC}"
  echo ""
  read -p "Drücke Enter zum Fortfahren..."
fi

# ========================================
# 5. RENDER.COM (Backend)
# ========================================

echo ""
echo -e "${BLUE}🔥 Step 4: Render.com Backend Deployment${NC}"
echo "----------------------------------------"

echo ""
echo "Anleitung:"
echo "  1. Gehe zu: https://render.com/register"
echo "  2. Sign up mit GitHub (KEINE Kreditkarte!)"
echo "  3. Dashboard → 'New' → 'Web Service'"
echo "  4. 'Connect Repository'"
echo "  5. Wähle dein KEAN Repository"
echo "  6. Configuration:"
echo "     - Name: kean-api"
echo "     - Runtime: Python 3"
echo "     - Region: Frankfurt"
echo "     - Branch: main"
echo "     - Build: pip install -r requirements.txt"
echo "     - Start: uvicorn api.main:app --host 0.0.0.0 --port \$PORT"
echo "     - Instance Type: FREE ✅"
echo ""
echo "  7. Environment Variables (klicke 'Add Environment Variable'):"
echo ""

# Show required env vars
echo -e "${YELLOW}Erforderliche Variables:${NC}"
echo ""

# Read from .env if exists
if [ -f ".env" ]; then
  echo "Aus deiner .env:"
  echo ""
  
  # Extract important vars
  grep "^DATABASE_URL=" .env || echo "  DATABASE_URL=<from Supabase>"
  grep "^JWT_SECRET=" .env || echo "  JWT_SECRET=<generate with: openssl rand -hex 32>"
  grep "^STRIPE_SECRET_KEY=" .env || echo "  STRIPE_SECRET_KEY=<from Stripe Dashboard>"
  grep "^MOLLIE_API_KEY=" .env || echo "  MOLLIE_API_KEY=<from Mollie Dashboard>"
  
  echo ""
  echo "Kopiere diese Werte in Render Environment Variables!"
else
  echo "  DATABASE_URL=postgresql://..."
  echo "  JWT_SECRET=<generiere neu>"
  echo "  STRIPE_SECRET_KEY=sk_test_..."
  echo "  MOLLIE_API_KEY=test_..."
fi

echo ""
echo "  8. Klicke 'Create Web Service'"
echo "  9. Warte 5-10 Min auf Deploy..."
echo ""

read -p "Backend deployed? (y/n): " backend_done

if [ "$backend_done" = "y" ]; then
  echo ""
  read -p "Backend URL (z.B. https://kean-api.onrender.com): " backend_url
  
  echo ""
  echo -e "${GREEN}✅ Backend deployed!${NC}"
  echo -e "${BLUE}URL: $backend_url${NC}"
fi

# ========================================
# 6. CONNECT FRONTEND & BACKEND
# ========================================

echo ""
echo -e "${BLUE}🔗 Step 5: Frontend mit Backend verbinden${NC}"
echo "----------------------------------------"

echo ""
echo "Anleitung:"
echo "  1. Gehe zu: Cloudflare Dashboard → Pages"
echo "  2. Öffne dein 'kean-spaceship' Projekt"
echo "  3. Settings → Environment variables"
echo "  4. Add variable:"
echo "     - Name: API_BASE"
echo "     - Value: $backend_url"
echo "  5. Klicke 'Save'"
echo "  6. Redeploy (automatisch)"
echo ""

read -p "Environment Variable gesetzt? (y/n): " env_set

if [ "$env_set" = "y" ]; then
  echo -e "${GREEN}✅ Frontend & Backend connected!${NC}"
fi

# ========================================
# 7. KEEP-ALIVE (CRON-JOB)
# ========================================

echo ""
echo -e "${BLUE}⏰ Step 6: Keep-Alive Setup${NC}"
echo "----------------------------------------"

echo ""
echo "Problem: Render FREE schläft nach 15 Min Inaktivität"
echo "Lösung: Cron-Job weckt Server alle 10 Min auf"
echo ""
echo "Anleitung:"
echo "  1. Gehe zu: https://cron-job.org/en/ (KOSTENLOS!)"
echo "  2. Sign up (mit E-Mail)"
echo "  3. Dashboard → 'Create cronjob'"
echo "  4. Configuration:"
echo "     - Title: KEAN Keep-Alive"
echo "     - URL: $backend_url/health"
echo "     - Interval: Every 10 minutes"
echo "  5. Save"
echo ""

read -p "Cron-Job erstellt? (y/n): " cron_done

if [ "$cron_done" = "y" ]; then
  echo -e "${GREEN}✅ Keep-Alive active! Backend läuft 24/7${NC}"
fi

# ========================================
# 8. VERIFICATION
# ========================================

echo ""
echo -e "${BLUE}🔍 Step 7: Verification${NC}"
echo "----------------------------------------"

echo ""
echo "Testing endpoints..."
echo ""

# Test Backend
if [ ! -z "$backend_url" ]; then
  echo -e "${BLUE}Testing Backend...${NC}"
  if curl -s "$backend_url/health" > /dev/null; then
    echo -e "${GREEN}✅ Backend online${NC}"
  else
    echo -e "${YELLOW}⚠️  Backend noch nicht erreichbar (warte 1-2 Min)${NC}"
  fi
fi

# Test Frontend
echo -e "${BLUE}Testing Frontend...${NC}"
if curl -s "https://kean-spaceship.pages.dev" > /dev/null; then
  echo -e "${GREEN}✅ Frontend online${NC}"
else
  echo -e "${YELLOW}⚠️  Frontend noch nicht erreichbar${NC}"
fi

# ========================================
# 9. SUCCESS!
# ========================================

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}🎉 KEAN Spaceship ist LIVE!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${BLUE}📱 Deine URLs:${NC}"
echo ""
echo -e "   🌐 Web Shell:      ${GREEN}https://kean-spaceship.pages.dev${NC}"
echo -e "   🔧 API (Swagger):  ${GREEN}$backend_url/docs${NC}"
echo -e "   🗄️  Database:       ${GREEN}Supabase Dashboard${NC}"
echo ""
echo -e "${BLUE}💰 Kosten:${NC}"
echo ""
echo "   ☁️  Cloudflare Pages:    €0/Monat"
echo "   🔥 Render.com Backend:  €0/Monat"
echo "   🗄️  Supabase PostgreSQL: €0/Monat"
echo "   ⏰ Cron-Job.org:        €0/Monat"
echo "   ────────────────────────────────"
echo "   Total:                  €0/Monat ✅"
echo ""
echo -e "${BLUE}📚 Nächste Schritte:${NC}"
echo ""
echo "   1. Teste deine App: https://kean-spaceship.pages.dev"
echo "   2. API Docs: $backend_url/docs"
echo "   3. Custom Domain verbinden (optional)"
echo "   4. Payments aktivieren (Stripe/Mollie)"
echo "   5. Analytics einrichten"
echo ""
echo -e "${BLUE}📖 Dokumentation:${NC}"
echo ""
echo "   - FREE-TIER-DEPLOYMENT.md"
echo "   - CLOUDFLARE-DEPLOYMENT.md"
echo "   - KEAN-PRO-COMPLETE-SUMMARY.md"
echo ""
echo -e "${GREEN}🚀 Happy Coding!${NC}"
echo ""


