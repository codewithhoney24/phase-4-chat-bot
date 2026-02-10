# PowerShell script to set up Minikube cluster with required resources and addons

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Write-Host "Starting Minikube cluster setup..." -ForegroundColor Green

# Check if minikube is installed
try {
    minikube version | Out-Null
} catch {
    Write-Error "Error: minikube is not installed. Please install minikube first."
    exit 1
}

# Check if kubectl is installed
try {
    kubectl version --client | Out-Null
} catch {
    Write-Error "Error: kubectl is not installed. Please install kubectl first."
    exit 1
}

# Check if helm is installed
try {
    helm version | Out-Null
} catch {
    Write-Error "Error: helm is not installed. Please install helm first."
    exit 1
}

# Start minikube with 4 CPUs and 8GB RAM
Write-Host "Starting Minikube cluster with 4 CPUs and 8GB RAM..." -ForegroundColor Yellow
minikube start --cpus=4 --memory=8192 --disk-size=20g

# Enable required addons
Write-Host "Enabling metrics-server addon..." -ForegroundColor Yellow
minikube addons enable metrics-server

Write-Host "Enabling dashboard addon..." -ForegroundColor Yellow
minikube addons enable dashboard

Write-Host "Minikube cluster setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "To access the dashboard, run: minikube dashboard"
Write-Host "To set Docker environment to Minikube, run: minikube docker-env"