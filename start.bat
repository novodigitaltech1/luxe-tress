@echo off
title Luxe Tress - Starting all services...
color 0A

echo ============================================
echo    LUXE TRESS - Starting All Services
echo ============================================
echo.

:: Kill any existing processes on our ports
echo [1/4] Cleaning up old processes...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3001 ^| findstr LISTENING') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3002 ^| findstr LISTENING') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do taskkill /PID %%a /F >nul 2>&1
timeout /t 2 >nul

:: Start Docker containers
echo [2/4] Starting Docker containers...
docker start ecommerce-postgres 2>nul
docker start ecommerce-redis 2>nul
echo       Postgres and Redis started.
timeout /t 3 >nul

:: Start Backend with auto-restart
echo [3/4] Starting Backend (port 3001) with auto-restart...
start "LuxeTress-Backend" cmd /c "title LuxeTress Backend (3001) && cd /d D:\website for tamim\backend && :RESTART_LOOP && echo [%time%] Starting backend... && npx nest start --webpack && echo [%time%] Backend stopped. Restarting in 3s... && timeout /t 3 /nobreak >nul && goto RESTART_LOOP"
timeout /t 8 >nul

:: Start Admin
echo [4/4] Starting Admin Panel (port 3002)...
start "LuxeTress-Admin" cmd /c "title LuxeTress Admin (3002) && cd /d D:\website for tamim\admin && npx next dev -p 3002"
timeout /t 5 >nul

:: Start Frontend
echo [4/4] Starting Frontend (port 3000)...
start "LuxeTress-Frontend" cmd /c "title LuxeTress Frontend (3000) && cd /d D:\website for tamim\frontend && npx next dev -p 3000"
timeout /t 5 >nul

echo.
echo ============================================
echo    ALL SERVICES STARTED
echo ============================================
echo    Frontend:  http://localhost:3000
echo    Backend:   http://localhost:3001
echo    Swagger:   http://localhost:3001/api/docs
echo    Admin:     http://localhost:3002
echo ============================================
echo.
echo    Backend has AUTO-RESTART enabled.
echo    If Redis drops, it will reconnect automatically.
echo.
echo    Press Ctrl+C in this window to stop all.
echo ============================================
pause
