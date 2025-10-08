@echo off
REM ===================================================================
REM KEAN Spaceship Enhanced – Quick Start Script (Windows)
REM ===================================================================

echo.
echo 🛸 KEAN Spaceship Enhanced – Startup Script
echo ============================================
echo.

REM Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python ist nicht installiert. Bitte installieren: https://python.org
    pause
    exit /b 1
)

echo ✅ Python gefunden
echo.

REM Virtual Environment
if not exist ".venv" (
    echo 📦 Erstelle Virtual Environment...
    python -m venv .venv
)

echo ✅ Virtual Environment bereit
echo.

REM Activate
echo 🔌 Aktiviere Virtual Environment...
call .venv\Scripts\activate.bat

REM Install Dependencies
if not exist ".venv\installed" (
    echo 📥 Installiere Dependencies...
    pip install -r requirements_enhanced.txt
    echo. > .venv\installed
) else (
    echo ✅ Dependencies bereits installiert
)

REM Check OpenAI Key
if "%OPENAI_API_KEY%"=="" (
    echo ⚠️  OPENAI_API_KEY nicht gesetzt
    echo    Chatbot nutzt FAQ-Fallback (kein GPT-4)
    echo    Zum Aktivieren: set OPENAI_API_KEY=sk-...
) else (
    echo ✅ GPT-4 Chatbot aktiv
)

echo.
echo 🚀 Starte FastAPI Backend...
echo    API: http://localhost:8000
echo    Swagger Docs: http://localhost:8000/docs
echo.

REM Start API in background
start /B uvicorn api.main_updated:app --host 0.0.0.0 --port 8000 --reload

REM Wait
timeout /t 3 /nobreak >nul

REM Check API
curl -s http://localhost:8000/health >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ API läuft
) else (
    echo ❌ API konnte nicht gestartet werden
    pause
    exit /b 1
)

echo.
echo 🎨 Starte Streamlit UI...
echo    UI: http://localhost:8501
echo.
echo 📌 Drücke Ctrl+C zum Beenden
echo.

REM Start Streamlit (blocks)
streamlit run app_streamlit\app_enhanced.py

echo.
echo 🛑 Services beendet
echo 👋 Bis bald!
pause


