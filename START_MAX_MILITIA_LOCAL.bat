@echo off
setlocal EnableExtensions EnableDelayedExpansion
title MAX MILITIA - Local Host
cd /d "%~dp0" || goto :fatal

echo.
echo  MAX MILITIA - Local Hosting
echo  ---------------------------------------
echo.

where node >nul 2>nul
if errorlevel 1 goto :missing_node
where npx >nul 2>nul
if errorlevel 1 goto :missing_npx

if not exist "node_modules\vite\bin\vite.js" goto :install_dependencies
if not exist "node_modules\tsx\dist\cli.mjs" goto :install_dependencies
goto :dependencies_ready

:install_dependencies
echo Dependencies are missing. Installing the locked project dependencies...
call npx --yes pnpm@10.18.0 install --frozen-lockfile
if errorlevel 1 goto :install_failed

:dependencies_ready
set "WEB_PORT="
for /f %%P in ('powershell -NoProfile -Command "$ports=3000..3010; foreach($p in $ports){$l=$null; try{$l=[System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback,[int]$p); $l.Start(); $l.Stop(); [Console]::WriteLine($p); exit 0}catch{if($l){$l.Stop()}}}; exit 1" 2^>nul') do set "WEB_PORT=%%P"
if not defined WEB_PORT goto :no_web_port

powershell -NoProfile -Command "$l=$null; try{$l=[System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback,8787); $l.Start(); $l.Stop(); exit 0}catch{if($l){$l.Stop()}; exit 1}" >nul 2>nul
if errorlevel 1 goto :websocket_port_busy

set "VITE_WS_URL=ws://127.0.0.1:8787"
set "ALLOWED_ORIGINS="
set "WS_PORT=8787"
echo Starting Vite on http://127.0.0.1:%WEB_PORT% and multiplayer on port %WS_PORT%...
start "MAX MILITIA Local Servers" /D "%~dp0" cmd.exe /k "set PORT=%WEB_PORT%&& set WS_PORT=%WS_PORT%&& node scripts\dev-all.mjs"

set /a WAIT_COUNT=0
:wait_for_web
powershell -NoProfile -Command "try{Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:%WEB_PORT%/' -TimeoutSec 2 | Out-Null; exit 0}catch{exit 1}" >nul 2>nul
if not errorlevel 1 goto :open_game
set /a WAIT_COUNT+=1
if !WAIT_COUNT! GEQ 30 goto :startup_timeout
timeout /t 1 /nobreak >nul
goto :wait_for_web

:open_game
echo Game is ready. Opening your browser...
start "" "http://127.0.0.1:%WEB_PORT%/"
echo.
echo Keep the MAX MILITIA Local Servers window open while you play.
echo Close that window or press Ctrl+C in it to stop both services.
echo.
exit /b 0

:missing_node
echo ERROR: Node.js is not installed or is not on PATH.
echo Install Node.js LTS, then double-click this file again.
goto :show_error

:missing_npx
echo ERROR: npx is missing. Reinstall Node.js LTS with npm included.
goto :show_error

:install_failed
echo ERROR: Dependency installation failed. Check your internet connection and try again.
goto :show_error

:no_web_port
echo ERROR: Ports 3000 through 3010 are all busy; no server was started.
echo Close an old MAX MILITIA Vite window or free one of those ports, then retry.
goto :show_error

:websocket_port_busy
echo ERROR: Multiplayer port 8787 is already in use; no process was stopped.
echo Check it with: netstat -ano ^| findstr :8787
echo Close the old MAX MILITIA server window, then retry.
goto :show_error

:startup_timeout
echo ERROR: The local page did not respond within 30 seconds.
echo Check the MAX MILITIA Local Servers window for startup errors.
goto :show_error

:fatal
echo ERROR: Could not enter the game folder.
goto :show_error

:show_error
echo.
pause
exit /b 1
