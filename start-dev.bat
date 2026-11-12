@echo off
REM ============================================================
REM  PestWatch AI - isang click para patakbuhin ang lahat:
REM    1. Backend  (Laravel)  -> http://<IP>:8000
REM    2. AI       (FastAPI)  -> http://<IP>:8001
REM    3. Mobile   (Expo)     -> i-scan ang QR sa Expo Go
REM  Para huminto: isara ang mga tab/window (o Ctrl+C sa bawat isa).
REM ============================================================

setlocal
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

REM --- Siguraduhing nandiyan ang mga kailangan ---
if not exist "%ROOT%\ai-service\.venv\Scripts\python.exe" (
    echo [ERROR] Walang ai-service\.venv. Gawin muna:
    echo         cd ai-service
    echo         python -m venv .venv
    echo         .venv\Scripts\pip install -r requirements.txt
    pause
    exit /b 1
)
if not exist "%ROOT%\mobile\node_modules" (
    echo [ERROR] Walang mobile\node_modules. Gawin muna: cd mobile ^&^& npm install
    pause
    exit /b 1
)
if not exist "%ROOT%\backend\vendor" (
    echo [ERROR] Walang backend\vendor. Gawin muna: cd backend ^&^& composer install
    pause
    exit /b 1
)

REM --- Babala kapag hindi naka-on ang MySQL ng Laragon ---
netstat -an | find ":3306" | find "LISTENING" >nul
if errorlevel 1 (
    echo [BABALA] Mukhang hindi naka-on ang MySQL ^(port 3306^).
    echo          Buksan ang Laragon at i-click ang "Start All", tapos pindutin ang anumang key.
    pause
)

set "BACKEND_CMD=php artisan serve --host 0.0.0.0 --port 8000"
REM python -m uvicorn: ang uvicorn.exe sa venv ay nakaturo pa sa lumang folder (PestWatch-AI-Service)
set "AI_CMD=.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8001"
REM --go: Expo Go (iPhone). Para sa development build: npx expo start --dev-client
set "MOBILE_CMD=npx expo start --go"

REM --- Windows Terminal: tatlong tab sa iisang window ---
where wt >nul 2>nul
if not errorlevel 1 (
    wt -w new --title "Backend" -d "%ROOT%\backend" cmd /k "%BACKEND_CMD%" ; new-tab --title "AI Service" -d "%ROOT%\ai-service" cmd /k "%AI_CMD%" ; new-tab --title "Mobile" -d "%ROOT%\mobile" cmd /k "%MOBILE_CMD%"
    goto done
)

REM --- Kung walang Windows Terminal: tatlong hiwalay na window ---
start "Backend"    /d "%ROOT%\backend"    cmd /k "%BACKEND_CMD%"
start "AI Service" /d "%ROOT%\ai-service" cmd /k "%AI_CMD%"
start "Mobile"     /d "%ROOT%\mobile"     cmd /k "%MOBILE_CMD%"

:done
echo.
echo Nagsimula na ang Backend (8000), AI Service (8001) at Mobile (Expo).
echo I-scan ang QR code sa tab na "Mobile" gamit ang Expo Go.
endlocal

