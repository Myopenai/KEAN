#!/bin/bash

echo "🛑 Stopping KEAN Spaceship Pro Services"
echo "========================================"

# Stop services by PID
for service in api streamlit analytics webshell; do
  if [ -f "logs/${service}.pid" ]; then
    PID=$(cat "logs/${service}.pid")
    if ps -p $PID > /dev/null 2>&1; then
      echo "🛑 Stopping $service (PID: $PID)"
      kill $PID
      rm "logs/${service}.pid"
    else
      echo "⚠️  $service not running"
      rm "logs/${service}.pid" 2>/dev/null
    fi
  fi
done

# Cleanup
echo "🧹 Cleaning up..."
pkill -f "uvicorn api.main:app" 2>/dev/null
pkill -f "streamlit run" 2>/dev/null
pkill -f "python -m http.server 8080" 2>/dev/null

echo "✅ All services stopped"


