# PowerShell script to deploy the Finance Todo AI Chatbot application to Minikube

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Write-Host "Starting deployment of Finance Todo AI Chatbot application..." -ForegroundColor Green

# Check if we're connected to minikube
$clusterInfo = kubectl cluster-info 2>$null
if ($clusterInfo -notmatch "minikube") {
    Write-Warning "Warning: Not connected to Minikube cluster. Please run: minikube docker-env"
    $confirm = Read-Host "Continue anyway? (y/n)"
    if ($confirm -notmatch "^y$|^yes$") {
        exit 1
    }
}

# Create the namespace
Write-Host "Creating namespace..." -ForegroundColor Yellow
kubectl apply -f manifests/namespace.yaml

# Set the context to the new namespace
kubectl config set-context --current --namespace=finance-todo-app

# Build Docker images in minikube environment
Write-Host "Building Docker images in Minikube environment..." -ForegroundColor Yellow
minikube docker-env | Invoke-Expression
docker build -f ../Dockerfile.backend -t finance-todo-backend:latest ..
docker build -f ../Dockerfile.frontend -t finance-todo-frontend:latest ..

# Deploy PostgreSQL using Helm chart
Write-Host "Deploying PostgreSQL..." -ForegroundColor Yellow
helm upgrade --install postgresql ./helm/postgresql --namespace finance-todo-app --wait --timeout 10m

# Wait for PostgreSQL to be ready
Write-Host "Waiting for PostgreSQL to be ready..." -ForegroundColor Yellow
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=postgresql -n finance-todo-app --timeout=300s

# Deploy Backend using Helm chart
Write-Host "Deploying Backend..." -ForegroundColor Yellow
helm upgrade --install backend ./helm/backend --namespace finance-todo-app --wait --timeout 10m

# Wait for Backend to be ready
Write-Host "Waiting for Backend to be ready..." -ForegroundColor Yellow
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=backend -n finance-todo-app --timeout=300s

# Deploy Frontend using Helm chart
Write-Host "Deploying Frontend..." -ForegroundColor Yellow
helm upgrade --install frontend ./helm/frontend --namespace finance-todo-app --wait --timeout 10m

# Wait for Frontend to be ready
Write-Host "Waiting for Frontend to be ready..." -ForegroundColor Yellow
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=frontend -n finance-todo-app --timeout=300s

Write-Host "Application deployed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Access the application:" -ForegroundColor Cyan
Write-Host "Frontend: $(minikube service frontend --url -n finance-todo-app)"
Write-Host "Backend: $(minikube service backend --url -n finance-todo-app)"
Write-Host "PostgreSQL: postgresql-postgresql:5432 (within cluster)"