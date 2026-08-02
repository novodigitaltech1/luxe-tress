@echo off
title Stopping Luxe Tress Services...
color 0C

echo Stopping all Luxe Tress services...

:: Stop pm2 processes
echo Stopping backend (pm2)...
pm2 stop luxe-backend 2>nul
pm2 delete luxe-backend 2>nul

:: Kill frontend and admin by window title
taskkill /FI "WINDOWTITLE eq LuxeTress-Admin*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq LuxeTress-Frontend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq LuxeTress Admin*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq LuxeTress Frontend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq LuxeTress*" /F >nul 2>&1

:: Kill by port
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING 2^>nul') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3001 ^| findstr LISTENING 2^>nul') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3002 ^| findstr LISTENING 2^>nul') do taskkill /PID %%a /F >nul 2>&1

echo.
echo All services stopped.
timeout /t 3 >nul
