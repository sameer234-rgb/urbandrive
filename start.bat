@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo   Starting UrbanDrive Server (Port 5000)
echo ==========================================

if not exist "server\node_modules" (
    echo Installing server dependencies...
    pushd server
    call npm install
    popd
)

if not exist "server\dist\server.js" (
    echo Building TypeScript server...
    pushd server
    call npm run build
    popd
)

if not exist "client\node_modules" (
    echo Installing React client dependencies...
    pushd client
    call npm install
    popd
)

if not exist "client\dist\index.html" (
    echo Building React client...
    pushd client
    call npm run build
    popd
)

echo Launching UrbanDrive server on http://localhost:5000 ...
start "UrbanDrive Server" cmd /k "cd /d "%~dp0server" && node dist\server.js"

echo Waiting for http://localhost:5000 to be ready...
powershell -NoProfile -Command "for ($i=0; $i -lt 20; $i++) { try { $r = Invoke-WebRequest -Uri 'http://127.0.0.1:5000/api/health' -UseBasicParsing -TimeoutSec 1; if ($r.StatusCode -eq 200) { exit 0 } } catch {}; Start-Sleep -Milliseconds 500 }"

echo Opening http://localhost:5000 ...
start "" "http://localhost:5000"

echo.
echo UrbanDrive Homepage & Booking is at: http://localhost:5000
echo Track Booking Portal (Name+Phone):  http://localhost:5002
echo Driver Login & Portal:              http://localhost:5003
echo Admin Database Port:                http://127.0.0.1:5001 (user: admin / pass: urbandrive2026)
echo Keep the "UrbanDrive Server" window open while using the app.
endlocal
