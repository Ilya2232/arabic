@echo off
cd /d "%~dp0"
start "" /b node docs\phone.cjs
timeout /t 2 >nul
start "" docs\phone.svg
pause
