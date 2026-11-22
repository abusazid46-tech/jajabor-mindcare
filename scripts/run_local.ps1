# Windows PowerShell Execution Script for Jajabor MindCare Intelligence
Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "JAJABOR MINDCARE INTELLIGENCE - LOCAL PLATFORM LAUNCHER" -ForegroundColor Cyan
Write-Host "NESFIC 2026 | Stream 1 | Challenge ID: NESFIC-D-29" -ForegroundColor Yellow
Write-Host "National Health Mission, Assam | Health & Family Welfare Department" -ForegroundColor White
Write-Host "======================================================================" -ForegroundColor Cyan

$rootDir = Split-Path -Parent $PSScriptRoot

# 1. Start Backend
Write-Host "[1/2] Starting FastAPI Backend on http://127.0.0.1:8000..." -ForegroundColor Green
$backendProcess = Start-Process -FilePath "$rootDir\backend\venv\Scripts\python.exe" -ArgumentList "-m uvicorn app.main:app --host 127.0.0.1 --port 8000" -WorkingDirectory "$rootDir\backend" -PassThru

# 2. Start Frontend
Write-Host "[2/2] Starting Vite Frontend on http://localhost:3000..." -ForegroundColor Green
Set-Location "$rootDir\frontend"
npm.cmd run dev

