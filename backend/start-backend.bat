@echo off
cd /d D:\website for tamim\backend
:nest_start
echo [%time%] Starting backend...
npx nest start --webpack
echo [%time%] Backend stopped. Restarting in 3s...
timeout /t 3 /nobreak >nul
goto nest_start
