@echo off
REM Batch script for deploying Finance Todo AI Chatbot on Windows

echo 🚀 Starting Finance Todo AI Chatbot deployment...

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running. Please start Docker Desktop.
    pause
    exit /b 1
)

REM Check if docker-compose is available
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️  docker-compose not found. Checking for 'docker compose'...
    docker compose version >nul 2>&1
    if %errorlevel% neq 0 (
        echo ❌ Neither 'docker-compose' nor 'docker compose' found. Please install Docker Compose.
        pause
        exit /b 1
    )
    set COMPOSE_CMD=docker compose
) else (
    set COMPOSE_CMD=docker-compose
)

REM Load environment variables from .env file if it exists
if exist ".env" (
    for /f "tokens=*" %%i in ('type .env ^| findstr /v "^#"') do (
        for /f "delims== tokens=1,2" %%a in ("%%i") do (
            set "%%a=%%b"
        )
    )
    echo ✅ Environment variables loaded from .env
) else (
    echo ⚠️  No .env file found. Using default values.
)

REM Create secrets directory if it doesn't exist
if not exist "secrets" mkdir secrets

REM Check for required environment variables
set MISSING_VARS=
if "%OPENAI_API_KEY%"=="" if not exist "secrets\openai_api_key.txt" set MISSING_VARS=%MISSING_VARS% OPENAI_API_KEY
if "%AUTH_SECRET%"=="" if not exist "secrets\auth_secret.txt" set MISSING_VARS=%MISSING_VARS% AUTH_SECRET

if defined MISSING_VARS (
    echo ❌ Missing required environment variables:%MISSING_VARS%
    echo Please set them in your .env file or create corresponding secret files in the secrets/ directory.
    pause
    exit /b 1
)

REM Build and start services
echo 🏗️  Building and starting services...
%COMPOSE_CMD% -f docker-compose.optimized.yml up --build -d

REM Wait for services to start
echo ⏳ Waiting for services to start...
timeout /t 10 /nobreak >nul

REM Check service status
echo 📋 Service Status:
%COMPOSE_CMD% -f docker-compose.optimized.yml ps

echo.
echo 🌐 Application URLs:
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:8000
echo Health:   http://localhost:8000/health
echo.

echo ✅ Deployment completed successfully!
echo.
echo 💡 To view logs: %COMPOSE_CMD% -f docker-compose.optimized.yml logs -f
echo 💡 To stop services: %COMPOSE_CMD% -f docker-compose.optimized.yml down
pause