#!/bin/bash

# ===================================================================
# KEAN Spaceship Enhanced – Quick Start Script
# ===================================================================

set -e  # Exit on error

echo "🛸 KEAN Spaceship Enhanced – Startup Script"
echo "============================================"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 ist nicht installiert. Bitte installieren: https://python.org"
    exit 1
fi

echo -e "${GREEN}✅ Python 3 gefunden${NC}"

# Virtual Environment
if [ ! -d ".venv" ]; then
    echo -e "${BLUE}📦 Erstelle Virtual Environment...${NC}"
    python3 -m venv .venv
fi

echo -e "${GREEN}✅ Virtual Environment bereit${NC}"

# Activate
echo -e "${BLUE}🔌 Aktiviere Virtual Environment...${NC}"
source .venv/bin/activate

# Install Dependencies
if [ ! -f ".venv/installed" ]; then
    echo -e "${BLUE}📥 Installiere Dependencies...${NC}"
    pip install -r requirements_enhanced.txt
    touch .venv/installed
else
    echo -e "${GREEN}✅ Dependencies bereits installiert${NC}"
fi

# Check OpenAI Key (optional)
if [ -z "$OPENAI_API_KEY" ]; then
    echo -e "${YELLOW}⚠️  OPENAI_API_KEY nicht gesetzt${NC}"
    echo "   Chatbot nutzt FAQ-Fallback (kein GPT-4)"
    echo "   Zum Aktivieren: export OPENAI_API_KEY=sk-..."
else
    echo -e "${GREEN}✅ GPT-4 Chatbot aktiv${NC}"
fi

# Start API
echo ""
echo -e "${BLUE}🚀 Starte FastAPI Backend...${NC}"
echo "   API: http://localhost:8000"
echo "   Swagger Docs: http://localhost:8000/docs"
echo ""

# Start in background
uvicorn api.main_updated:app --host 0.0.0.0 --port 8000 --reload > /dev/null 2>&1 &
API_PID=$!

# Wait for API
echo "⏳ Warte auf API..."
sleep 3

# Check if API is up
if curl -s http://localhost:8000/health > /dev/null; then
    echo -e "${GREEN}✅ API läuft (PID: $API_PID)${NC}"
else
    echo -e "❌ API konnte nicht gestartet werden"
    kill $API_PID 2>/dev/null || true
    exit 1
fi

# Start Streamlit
echo ""
echo -e "${BLUE}🎨 Starte Streamlit UI...${NC}"
echo "   UI: http://localhost:8501"
echo ""
echo -e "${YELLOW}📌 Drücke Ctrl+C zum Beenden${NC}"
echo ""

streamlit run app_streamlit/app_enhanced.py

# Cleanup on exit
echo ""
echo "🛑 Beende Services..."
kill $API_PID 2>/dev/null || true
echo "👋 Bis bald!"


