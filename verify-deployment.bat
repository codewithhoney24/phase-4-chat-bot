@echo off
REM Verification script for Finance Todo AI Chatbot deployment on Windows

echo 🔍 Verifying Finance Todo AI Chatbot deployment...

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running
    pause
    exit /b 1
)

REM Set compose command
docker-compose --version >nul 2>&1
if %errorlevel% equ 0 (
    set COMPOSE_CMD=docker-compose
) else (
    docker compose version >nul 2>&1
    if %errorlevel% equ 0 (
        set COMPOSE_CMD=docker compose
    ) else (
        echo ❌ Neither docker-compose nor docker compose found
        pause
        exit /b 1
    )
)

REM Check if services are running
echo 📋 Checking service status...
for /f "skip=1" %%i in ('%COMPOSE_CMD% -f docker-compose.optimized.yml ps --format "table {{.Name}}^|{{.Status}}"') do (
    echo %%i
)
echo.

REM Check individual service statuses
for /f "tokens=2" %%i in ('%COMPOSE_CMD% -f docker-compose.optimized.yml ps frontend --format "{{.Status}}"') do set FRONTEND_STATUS=%%i
for /f "tokens=2" %%i in ('%COMPOSE_CMD% -f docker-compose.optimized.yml ps backend --format "{{.Status}}"') do set BACKEND_STATUS=%%i
for /f "tokens=2" %%i in ('%COMPOSE_CMD% -f docker-compose.optimized.yml ps db --format "{{.Status}}"') do set DB_STATUS=%%i

REM Check if services are running
set FAILED_SERVICES=
if not "%FRONTEND_STATUS:~0,2%"=="Up" set FAILED_SERVICES=%FAILED_SERVICES% frontend
if not "%BACKEND_STATUS:~0,2%"=="Up" set FAILED_SERVICES=%FAILED_SERVICES% backend
if not "%DB_STATUS:~0,2%"=="Up" set FAILED_SERVICES=%FAILED_SERVICES% database

if "%FAILED_SERVICES%"=="" (
    echo ✅ All services are running
    
    REM Test endpoints (using PowerShell for curl-like functionality)
    echo.
    echo 📡 Testing endpoints...
    
    REM Test backend health
    powershell -Command "try { $response = Invoke-WebRequest -Uri http://localhost:8000/health -Method GET -TimeoutSec 10; if ($response.StatusCode -eq 200) { Write-Host '✅ Backend health check passed' } else { Write-Host '❌ Backend health check failed' } } catch { Write-Host '❌ Backend health check failed' }"
    
    REM Test frontend accessibility
    powershell -Command "try { $response = Invoke-WebRequest -Uri http://localhost:3000 -Method GET -TimeoutSec 10; if ($response.StatusCode -eq 200) { Write-Host '✅ Frontend is accessible' } else { Write-Host '❌ Frontend is accessible' } } catch { Write-Host '❌ Frontend is not accessible' }"
    
    REM Test backend root endpoint
    powershell -Command "try { $response = Invoke-WebRequest -Uri http://localhost:8000 -Method GET -TimeoutSec 10; if ($response.StatusCode -eq 200) { Write-Host '✅ Backend root endpoint is accessible' } else { Write-Host '❌ Backend root endpoint is not accessible' } } catch { Write-Host '❌ Backend root endpoint is not accessible' }"
    
    echo.
    echo 🎉 Deployment verification completed successfully!
    echo 🌐 Access the application at:
    echo    Frontend: http://localhost:3000
    echo    Backend:  http://localhost:8000
    echo    Health:   http://localhost:8000/health
    
) else (
    echo ❌ The following services are not running: %FAILED_SERVICES%
    echo 🔧 Try restarting with: %COMPOSE_CMD% -f docker-compose.optimized.yml up -d
    pause
    exit /b 1
)

pause