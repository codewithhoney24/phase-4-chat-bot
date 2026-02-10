# PowerShell script to verify the deployment of Finance Todo AI Chatbot application

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Write-Host "Verifying Finance Todo AI Chatbot application deployment..." -ForegroundColor Green

# Check if we're connected to minikube
$clusterInfo = kubectl cluster-info 2>$null
if ($clusterInfo -notmatch "minikube") {
    Write-Error "Error: Not connected to Minikube cluster."
    exit 1
}

# Set the context to the finance-todo-app namespace
kubectl config set-context --current --namespace=finance-todo-app

# Check pods status
Write-Host "Checking pod statuses..." -ForegroundColor Yellow
kubectl get pods

Write-Host ""
Write-Host "Checking services..." -ForegroundColor Yellow
kubectl get services

Write-Host ""
Write-Host "Checking deployments..." -ForegroundColor Yellow
kubectl get deployments

Write-Host ""
Write-Host "Checking persistent volumes (if any)..." -ForegroundColor Yellow
kubectl get pvc

Write-Host ""
Write-Host "Checking logs for each component..." -ForegroundColor Yellow

# Get logs for PostgreSQL
Write-Host ""
Write-Host "=== PostgreSQL Logs ===" -ForegroundColor Magenta
$POSTGRES_POD = $(kubectl get pods -l app.kubernetes.io/name=postgresql -o jsonpath='{.items[0].metadata.name}' 2>$null)
if ($POSTGRES_POD) {
    kubectl logs $POSTGRES_POD
} else {
    Write-Host "PostgreSQL pod not found"
}

# Get logs for Backend
Write-Host ""
Write-Host "=== Backend Logs ===" -ForegroundColor Magenta
$BACKEND_POD = $(kubectl get pods -l app.kubernetes.io/name=backend -o jsonpath='{.items[0].metadata.name}' 2>$null)
if ($BACKEND_POD) {
    kubectl logs $BACKEND_POD
} else {
    Write-Host "Backend pod not found"
}

# Get logs for Frontend
Write-Host ""
Write-Host "=== Frontend Logs ===" -ForegroundColor Magenta
$FRONTEND_POD = $(kubectl get pods -l app.kubernetes.io/name=frontend -o jsonpath='{.items[0].metadata.name}' 2>$null)
if ($FRONTEND_POD) {
    kubectl logs $FRONTEND_POD
} else {
    Write-Host "Frontend pod not found"
}

Write-Host ""
Write-Host "Verification completed!" -ForegroundColor Green
Write-Host ""
Write-Host "Access URLs:" -ForegroundColor Cyan
$FRONTEND_URL = $(minikube service frontend --url -n finance-todo-app 2>$null)
$BACKEND_URL = $(minikube service backend --url -n finance-todo-app 2>$null)
Write-Host "Frontend: $($FRONTEND_URL ? $FRONTEND_URL : 'Service not available')"
Write-Host "Backend: $($BACKEND_URL ? $BACKEND_URL : 'Service not available')"