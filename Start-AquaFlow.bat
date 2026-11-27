@echo off
setlocal
cd /d "%~dp0"
start "AquaFlow server" /min cmd /c "node server.mjs"
timeout /t 2 /nobreak >nul
start "" "http://localhost:4173"
endlocal
