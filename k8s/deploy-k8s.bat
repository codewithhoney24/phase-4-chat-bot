@echo off
REM Batch script for deploying Finance Todo AI Chatbot on Minikube in Windows

setlocal enabledelayedexpansion

echo ==================================================
echo Finance Todo AI Chatbot - Kubernetes Deployment
echo ==================================================
echo.

REM Function to display usage
:usage
echo Usage: %0 [COMMAND]
echo.
echo Commands:
echo   setup     - Setup Minikube cluster with required resources and addons
echo   deploy    - Deploy the application to Minikube
echo   verify    - Verify the deployment
echo   all       - Run setup, deploy, and verify in sequence
echo   help      - Show this help message
echo.
goto :eof

REM Check if a command was provided
if "%1"=="" (
    call :usage
    exit /b 1
)

if /i "%1"=="setup" (
    echo Setting up Minikube cluster...
    powershell -ExecutionPolicy Bypass -File "scripts\setup-minikube.ps1"
) else if /i "%1"=="deploy" (
    echo Deploying application...
    powershell -ExecutionPolicy Bypass -File "scripts\deploy-all.ps1"
) else if /i "%1"=="verify" (
    echo Verifying deployment...
    powershell -ExecutionPolicy Bypass -File "scripts\verify-deployment.ps1"
) else if /i "%1"=="all" (
    echo Running complete deployment process...
    
    echo Step 1: Setting up Minikube cluster...
    powershell -ExecutionPolicy Bypass -File "scripts\setup-minikube.ps1"
    
    echo.
    echo Step 2: Building and deploying application...
    powershell -ExecutionPolicy Bypass -File "scripts\deploy-all.ps1"
    
    echo.
    echo Step 3: Verifying deployment...
    powershell -ExecutionPolicy Bypass -File "scripts\verify-deployment.ps1"
    
    echo.
    echo Complete deployment process finished!
) else if /i "%1"=="help" (
    call :usage
    exit /b 0
) else (
    call :usage
    exit /b 1
)

echo.
echo Deployment process completed successfully!