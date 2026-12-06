@echo off
cd /d "%~dp0"
echo Rebuilding and starting New-API Arabic Edition...
docker compose up -d --build
if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Build failed. Make sure Docker Desktop is running!
    pause
    exit /b 1
)
timeout /t 3 /nobreak >nul
start "" http://localhost:3000
