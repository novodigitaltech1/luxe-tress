@echo off
title Luxe Tress - Starting all services...
color 0A

echo ============================================
echo    LUXE TRESS - Starting All Services
echo ============================================
echo.

:: Kill old non-pm2 processes on our ports
echo [1/5] Cleaning up old processes...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3001 ^| findstr LISTENING 2^>nul') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3002 ^| findstr LISTENING 2^>nul') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING 2^>nul') do taskkill /PID %%a /F >nul 2>&1
timeout /t 2 >nul

:: Start Docker containers
echo [2/5] Starting Docker containers...
docker start ecommerce-postgres 2>nul
docker start ecommerce-redis 2>nul
echo       Waiting for database...
timeout /t 5 >nul

:: Wait for DB
set WAIT_COUNT=0
:WAIT_DB
docker exec ecommerce-postgres pg_isready -U ecommerce_user -d ecommerce_db >nul 2>&1
if %errorlevel% equ 0 goto DB_READY
set /a WAIT_COUNT+=1
if %WAIT_COUNT% geq 30 (
    echo       ERROR: Database not ready. Continuing anyway...
    goto DB_READY
)
timeout /t 2 /nobreak >nul
goto WAIT_DB
:DB_READY
echo       Database is ready.

:: Start Backend via pm2
echo [3/5] Starting Backend (port 3001) via pm2...
cd /d D:\website for tamim
pm2 delete luxe-backend 2>nul
pm2 start ecosystem.config.js
pm2 save
echo       Backend started with auto-restart (pm2).

:: Start Admin
echo [4/5] Starting Admin Panel (port 3002)...
start "LuxeTress-Admin" cmd /c "title LuxeTress Admin (3002) && cd /d D:\website for tamim\admin && npx next dev -p 3002"
timeout /t 5 >nul

:: Start Frontend
echo [5/5] Starting Frontend (port 3000)...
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
echo    Backend managed by pm2 (auto-restart).
echo    To check status: pm2 list
echo    To view logs:    pm2 logs luxe-backend
echo    To stop all:     run stop.bat
echo ============================================
pause
