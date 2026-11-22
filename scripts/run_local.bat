@echo off
echo ======================================================================
echo JAJABOR MINDCARE INTELLIGENCE - LOCAL PLATFORM LAUNCHER
echo NESFIC 2026 | Stream 1 | Challenge ID: NESFIC-D-29
echo National Health Mission, Assam
echo ======================================================================

set ROOT_DIR=%~dp0..

echo [1/2] Starting FastAPI Backend on http://127.0.0.1:8000...
start "MindCare Backend" "%ROOT_DIR%\backend\venv\Scripts\python.exe" -m uvicorn app.main:app --host 127.0.0.1 --port 8000

echo [2/2] Starting Frontend on http://localhost:3000...
cd /d "%ROOT_DIR%\frontend"
call npm.cmd run dev

