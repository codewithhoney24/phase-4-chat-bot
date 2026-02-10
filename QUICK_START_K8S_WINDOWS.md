# Quick Start Guide: Finance Todo AI Chatbot on Minikube (Windows)

## Prerequisites
- Windows 10 or later
- PowerShell 5.1 or later
- Minikube installed and working with a hypervisor (Hyper-V, VirtualBox, or Docker Desktop)
- kubectl installed
- Helm installed
- Docker installed and running

## Step-by-Step Deployment

### 1. Open PowerShell as Administrator
Open PowerShell as an administrator to ensure proper permissions for Minikube.

### 2. Navigate to Project Directory
```powershell
cd "D:\Finance Todo AI Chatbot"
```

### 3. Start Minikube Cluster
```powershell
minikube start --cpus=4 --memory=8192 --disk-size=20g
minikube addons enable metrics-server
minikube addons enable dashboard
```

### 4. Set Docker Environment to Minikube
```powershell
minikube docker-env | Invoke-Expression
```

### 5. Build Docker Images
```powershell
docker build -f Dockerfile.backend -t finance-todo-backend:latest .
docker build -f Dockerfile.frontend -t finance-todo-frontend:latest .
```

### 6. Deploy the Application
```powershell
# Create namespace
kubectl apply -f k8s/manifests/namespace.yaml

# Set context to the new namespace
kubectl config set-context --current --namespace=finance-todo-app

# Deploy PostgreSQL
helm upgrade --install postgresql ./k8s/helm/postgresql --namespace finance-todo-app --wait --timeout 10m

# Deploy Backend
helm upgrade --install backend ./k8s/helm/backend --namespace finance-todo-app --wait --timeout 10m

# Deploy Frontend
helm upgrade --install frontend ./k8s/helm/frontend --namespace finance-todo-app --wait --timeout 10m
```

### 7. Verify the Deployment
```powershell
kubectl get pods -n finance-todo-app
kubectl get services -n finance-todo-app
```

### 8. Access the Application
```powershell
# Get the frontend URL
minikube service frontend --url -n finance-todo-app

# Get the backend URL
minikube service backend --url -n finance-todo-app
```

## Using the Automated Scripts

Alternatively, you can use the automated scripts provided in the k8s directory:

### 1. Setup Minikube
```powershell
powershell -ExecutionPolicy Bypass -File "k8s\scripts\setup-minikube.ps1"
```

### 2. Deploy Application
```powershell
powershell -ExecutionPolicy Bypass -File "k8s\scripts\deploy-all.ps1"
```

### 3. Verify Deployment
```powershell
powershell -ExecutionPolicy Bypass -File "k8s\scripts\verify-deployment.ps1"
```

### 4. Complete Process in One Command
```powershell
k8s\deploy-k8s.bat all
```

## Troubleshooting Tips

### If Minikube fails to start:
- Make sure virtualization is enabled in BIOS
- Try using a different driver: `minikube start --driver=docker` or `minikube start --driver=hyperv`

### If Docker images don't build:
- Ensure Docker is running
- Run `minikube docker-env | Invoke-Expression` to configure Docker to use Minikube's container registry

### If services are not accessible:
- Check if pods are running: `kubectl get pods -n finance-todo-app`
- Check service status: `kubectl get services -n finance-todo-app`
- View pod logs: `kubectl logs <pod-name> -n finance-todo-app`

### Access Minikube Dashboard:
```powershell
minikube dashboard
```

## Clean Up
When you're done testing, clean up resources:
```powershell
# Uninstall Helm releases
helm uninstall postgresql -n finance-todo-app
helm uninstall backend -n finance-todo-app
helm uninstall frontend -n finance-todo-app

# Delete namespace
kubectl delete namespace finance-todo-app

# Stop Minikube
minikube stop
```

## Next Steps
- Access the application using the URLs provided after deployment
- Monitor the application through the Minikube dashboard
- Scale components as needed using kubectl scale commands
- Explore the Helm charts in the k8s/helm directory to customize the deployment