#!/bin/bash
set -e

echo "🚀 KEAN Spaceship Pro – Codespaces Setup"
echo "=========================================="

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Update system
echo -e "${BLUE}📦 Updating system packages...${NC}"
sudo apt-get update > /dev/null 2>&1

# Install PostgreSQL Client
echo -e "${BLUE}🐘 Installing PostgreSQL client...${NC}"
sudo apt-get install -y postgresql-client > /dev/null 2>&1

# Python Virtual Environment
echo -e "${BLUE}🐍 Setting up Python environment...${NC}"
python -m venv .venv
source .venv/bin/activate

# Install Python dependencies
echo -e "${BLUE}📥 Installing Python dependencies...${NC}"
pip install --upgrade pip > /dev/null 2>&1
pip install -r requirements.txt
pip install -r requirements_enhanced.txt 2>/dev/null || true

# Additional dependencies (2FA, Payments, Analytics)
echo -e "${BLUE}📥 Installing additional dependencies...${NC}"
pip install pyotp qrcode[pil] stripe mollie-api-python matplotlib seaborn 2>/dev/null || true

# Node.js dependencies (for Expo)
if [ -d "kean_mobile_expo" ]; then
  echo -e "${BLUE}📱 Installing Expo dependencies...${NC}"
  cd kean_mobile_expo
  npm install > /dev/null 2>&1
  cd ..
fi

# Environment setup
if [ ! -f ".env" ]; then
  echo -e "${BLUE}⚙️ Creating .env from template...${NC}"
  cp .env.example .env
  
  # Generate secrets
  JWT_SECRET=$(openssl rand -hex 32)
  TOTP_SECRET=$(openssl rand -hex 32)
  WEBHOOK_SECRET=$(openssl rand -hex 32)
  
  # Update .env
  sed -i "s/JWT_SECRET=.*/JWT_SECRET=$JWT_SECRET/" .env
  sed -i "s/TOTP_ISSUER=.*/TOTP_ISSUER=KEAN Spaceship/" .env
  sed -i "s/WEBHOOK_API_KEY=.*/WEBHOOK_API_KEY=$WEBHOOK_SECRET/" .env
  
  # GitHub Codespace URL
  CODESPACE_NAME=$(echo $CODESPACE_NAME)
  if [ ! -z "$CODESPACE_NAME" ]; then
    CODESPACE_URL="https://$CODESPACE_NAME-8000.app.github.dev"
    echo "CODESPACE_URL=$CODESPACE_URL" >> .env
    echo -e "${GREEN}✅ Codespace URL: $CODESPACE_URL${NC}"
  fi
  
  echo -e "${GREEN}✅ .env created with generated secrets${NC}"
fi

# Docker Compose (PostgreSQL + MinIO)
echo -e "${BLUE}🐳 Starting Docker services...${NC}"
docker-compose up -d postgres minio

# Wait for PostgreSQL
echo -e "${YELLOW}⏳ Waiting for PostgreSQL...${NC}"
for i in {1..30}; do
  if docker-compose exec -T postgres pg_isready -U kean > /dev/null 2>&1; then
    echo -e "${GREEN}✅ PostgreSQL ready${NC}"
    break
  fi
  sleep 1
done

# Database migrations
echo -e "${BLUE}🗄️ Running database migrations...${NC}"
alembic upgrade head

# Seed data
if [ -f "scripts/db_init.py" ]; then
  echo -e "${BLUE}🌱 Seeding database...${NC}"
  python scripts/db_init.py
fi

# Initialize S3 buckets
if [ -f "scripts/init_s3.py" ]; then
  echo -e "${BLUE}🪣 Initializing S3 buckets...${NC}"
  python scripts/init_s3.py 2>/dev/null || echo "S3 init skipped (optional)"
fi

# VAPID keys for Web Push
if ! grep -q "VAPID_PUBLIC_KEY" .env; then
  echo -e "${BLUE}🔐 Generating VAPID keys for Web Push...${NC}"
  python -c "
from py_vapid import Vapid
v = Vapid()
v.generate_keys()
print('VAPID_PUBLIC_KEY=' + v.public_key.decode())
print('VAPID_PRIVATE_KEY=' + v.private_key.decode())
" >> .env
  echo "VAPID_SUBJECT=mailto:admin@kean.example" >> .env
  echo -e "${GREEN}✅ VAPID keys generated${NC}"
fi

# Create directories
mkdir -p public/static/{css,js,icons}
mkdir -p data logs

# Build Web Shell
if [ -f "public/index.html" ]; then
  echo -e "${BLUE}🌐 Web Shell ready${NC}"
fi

# Success message
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ KEAN Spaceship Pro setup complete!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${BLUE}🎯 Next steps:${NC}"
echo "   1. Review .env file"
echo "   2. Run: bash .devcontainer/start-services.sh"
echo "   3. Open ports in PORTS tab"
echo ""
echo -e "${BLUE}📚 Documentation:${NC}"
echo "   - README.md"
echo "   - KEAN-PRO-COMPLETE-SUMMARY.md"
echo ""


