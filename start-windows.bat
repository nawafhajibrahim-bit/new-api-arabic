@echo off
cd /d "%~dp0"
echo Starting New-API Arabic Edition...
docker compose up -d
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Make sure Docker Desktop is running!
    pause
    exit /b 1
)
timeout /t 3 /nobreak >nul
start "" http://localhost:3000
