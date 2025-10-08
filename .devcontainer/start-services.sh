#!/bin/bash

echo "🚀 Starting KEAN Spaceship Pro Services"
echo "========================================"

# Activate venv
source .venv/bin/activate

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check if services already running
if pgrep -f "uvicorn api.main:app" > /dev/null; then
  echo -e "${GREEN}✅ FastAPI already running${NC}"
else
  echo -e "${BLUE}🚀 Starting FastAPI Backend...${NC}"
  nohup uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload > logs/api.log 2>&1 &
  echo $! > logs/api.pid
  sleep 2
  echo -e "${GREEN}✅ FastAPI started (PID: $(cat logs/api.pid))${NC}"
fi

if pgrep -f "streamlit run" > /dev/null; then
  echo -e "${GREEN}✅ Streamlit already running${NC}"
else
  echo -e "${BLUE}🎨 Starting Streamlit UI...${NC}"
  nohup streamlit run app_streamlit/app_enhanced.py --server.port 8501 --server.address 0.0.0.0 > logs/streamlit.log 2>&1 &
  echo $! > logs/streamlit.pid
  sleep 2
  echo -e "${GREEN}✅ Streamlit started (PID: $(cat logs/streamlit.pid))${NC}"
fi

if pgrep -f "streamlit run analytics_dashboard" > /dev/null; then
  echo -e "${GREEN}✅ Analytics Dashboard already running${NC}"
else
  if [ -f "analytics_dashboard/app_admin/dashboard.py" ]; then
    echo -e "${BLUE}📊 Starting Analytics Dashboard...${NC}"
    nohup streamlit run analytics_dashboard/app_admin/dashboard.py --server.port 8502 --server.address 0.0.0.0 > logs/analytics.log 2>&1 &
    echo $! > logs/analytics.pid
    sleep 2
    echo -e "${GREEN}✅ Analytics Dashboard started (PID: $(cat logs/analytics.pid))${NC}"
  fi
fi

if pgrep -f "python -m http.server 8080" > /dev/null; then
  echo -e "${GREEN}✅ Web Shell already running${NC}"
else
  echo -e "${BLUE}🌐 Starting Web Shell (PWA)...${NC}"
  cd public && nohup python -m http.server 8080 > ../logs/webshell.log 2>&1 &
  echo $! > ../logs/webshell.pid
  cd ..
  sleep 1
  echo -e "${GREEN}✅ Web Shell started (PID: $(cat logs/webshell.pid))${NC}"
fi

# Get Codespace URLs
if [ ! -z "$CODESPACE_NAME" ]; then
  echo ""
  echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${GREEN}🎉 KEAN Spaceship Pro is LIVE!${NC}"
  echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo ""
  echo -e "${BLUE}📱 Access your services:${NC}"
  echo ""
  echo -e "   🌐 Web Shell (PWA):       ${GREEN}https://$CODESPACE_NAME-8080.app.github.dev${NC}"
  echo -e "   🔧 FastAPI (Swagger):     ${GREEN}https://$CODESPACE_NAME-8000.app.github.dev/docs${NC}"
  echo -e "   🎨 Streamlit UI:          ${GREEN}https://$CODESPACE_NAME-8501.app.github.dev${NC}"
  echo -e "   📊 Analytics Dashboard:   ${GREEN}https://$CODESPACE_NAME-8502.app.github.dev${NC}"
  echo -e "   🪣 MinIO Console:         ${GREEN}https://$CODESPACE_NAME-9001.app.github.dev${NC}"
  echo ""
  echo -e "${BLUE}📝 Logs:${NC}"
  echo "   - API:        tail -f logs/api.log"
  echo "   - Streamlit:  tail -f logs/streamlit.log"
  echo "   - Analytics:  tail -f logs/analytics.log"
  echo "   - Web Shell:  tail -f logs/webshell.log"
  echo ""
  echo -e "${BLUE}🛑 Stop services:${NC}"
  echo "   bash .devcontainer/stop-services.sh"
  echo ""
else
  echo ""
  echo -e "${GREEN}✅ All services started!${NC}"
  echo ""
  echo -e "${BLUE}📱 Access your services:${NC}"
  echo "   - FastAPI:   http://localhost:8000/docs"
  echo "   - Streamlit: http://localhost:8501"
  echo "   - Web Shell: http://localhost:8080"
  echo ""
fi

# Health check
sleep 3
echo -e "${BLUE}🔍 Health check...${NC}"

if curl -s http://localhost:8000/health > /dev/null; then
  echo -e "${GREEN}✅ FastAPI healthy${NC}"
else
  echo -e "⚠️  FastAPI not responding (check logs/api.log)"
fi

echo ""
echo -e "${GREEN}🚀 Ready to code!${NC}"


