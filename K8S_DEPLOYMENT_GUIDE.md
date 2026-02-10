# Kubernetes Deployment Guide for Finance Todo AI Chatbot

## Overview
This document provides a complete guide for deploying the Finance Todo AI Chatbot application on Kubernetes using Minikube. The application consists of three main components:
- **Frontend**: Next.js application serving the user interface
- **Backend**: FastAPI application providing the API services
- **Database**: PostgreSQL database storing application data

## Prerequisites
Before starting the deployment, ensure you have the following tools installed:
- [Minikube](https://minikube.sigs.k8s.io/docs/start/)
- [kubectl](https://kubernetes.io/docs/tasks/tools/)
- [Helm](https://helm.sh/docs/intro/install/)
- [Docker](https://docs.docker.com/get-docker/)

## Architecture
The deployment follows a standard three-tier architecture:
```
┌─────────────┐    ┌─────────────┐    ┌──────────────┐
│   Client    │ ←→ │   Frontend  │ ←→ │    Backend   │ ←→ │ Database │
│   Browser   │    │   (Next.js) │    │   (FastAPI)  │    │(PostgreSQL)│
└─────────────┘    └─────────────┘    └──────────────┘    └──────────┘
```

## Deployment Steps

### 1. Clone or Navigate to the Project Directory
```bash
cd "D:\Finance Todo AI Chatbot"
```

### 2. Start Minikube Cluster
Run the setup script to start Minikube with the required resources:
```bash
# On Windows
powershell -ExecutionPolicy Bypass -File "k8s\scripts\setup-minikube.ps1"

# Or using the batch file
k8s\deploy-k8s.bat setup
```

This will:
- Start Minikube with 4 CPUs and 8GB RAM
- Enable required addons (metrics-server, dashboard)
- Verify the cluster is running properly

### 3. Deploy the Application
Deploy all components using the deployment script:
```bash
# On Windows
powershell -ExecutionPolicy Bypass -File "k8s\scripts\deploy-all.ps1"

# Or using the batch file
k8s\deploy-k8s.bat deploy
```

This will:
- Build Docker images for frontend and backend
- Deploy PostgreSQL database with initialization scripts
- Deploy the backend service
- Deploy the frontend service
- Wait for all services to be ready

### 4. Verify the Deployment
Verify that all components are running correctly:
```bash
# On Windows
powershell -ExecutionPolicy Bypass -File "k8s\scripts\verify-deployment.ps1"

# Or using the batch file
k8s\deploy-k8s.bat verify
```

### 5. Access the Application
After successful deployment, access the application using the URLs provided by the verification script:
- Frontend: Available via NodePort service
- Backend: Available internally within the cluster
- Database: Available internally within the cluster

## Complete Deployment Process
To run the entire process in one go:
```bash
# On Windows
k8s\deploy-k8s.bat all
```

## Configuration Details

### PostgreSQL Configuration
- Image: `postgres:14.5`
- Database: `financetodo`
- Username: `postgres`
- Password: `postgrespassword` (stored in values file)
- Persistence: 1GB PersistentVolumeClaim
- Initialization: Creates todos and users tables

### Backend Configuration
- Image: `finance-todo-backend:latest`
- Port: 8000
- Environment Variables:
  - `DATABASE_URL`: Connection string to PostgreSQL
  - `SECRET_KEY`: Secret key for security
  - `DEBUG`: Debug mode flag
  - `ALLOWED_HOSTS`: Allowed hosts configuration

### Frontend Configuration
- Image: `finance-todo-frontend:latest`
- Port: 3000
- Service Type: NodePort (accessible externally)
- Environment Variables:
  - `NEXT_PUBLIC_API_URL`: Backend API URL
  - `NODE_ENV`: Production environment
  - `PORT`: Port number

## Troubleshooting

### Common Issues and Solutions

1. **Minikube won't start**
   - Ensure virtualization is enabled in BIOS
   - Try using a different driver: `minikube start --driver=hyperv` (Windows)

2. **Images not building**
   - Ensure Docker is running
   - Run `minikube docker-env` to configure Docker to use Minikube's container registry

3. **Services not accessible**
   - Check if pods are running: `kubectl get pods -n finance-todo-app`
   - Check service status: `kubectl get services -n finance-todo-app`
   - View pod logs: `kubectl logs <pod-name> -n finance-todo-app`

4. **Database connection issues**
   - Verify PostgreSQL is running: `kubectl get pods -l app.kubernetes.io/name=postgresql -n finance-todo-app`
   - Check database logs: `kubectl logs <postgresql-pod-name> -n finance-todo-app`

### Useful Commands
```bash
# Check all resources in the namespace
kubectl get all -n finance-todo-app

# Get detailed information about a specific pod
kubectl describe pod <pod-name> -n finance-todo-app

# View logs of a specific pod
kubectl logs <pod-name> -n finance-todo-app

# Execute commands inside a pod
kubectl exec -it <pod-name> -n finance-todo-app -- /bin/sh

# Access the Minikube dashboard
minikube dashboard

# Get service URLs
minikube service frontend --url -n finance-todo-app
minikube service backend --url -n finance-todo-app
```

## Scaling and Maintenance

### Scaling Applications
Scale the frontend or backend as needed:
```bash
# Scale frontend to 2 replicas
kubectl scale deployment frontend --replicas=2 -n finance-todo-app

# Scale backend to 3 replicas
kubectl scale deployment backend --replicas=3 -n finance-todo-app
```

### Updating Applications
To update the application with new Docker images:
```bash
# Rebuild images
minikube docker-env | Invoke-Expression
docker build -f Dockerfile.backend -t finance-todo-backend:latest .
docker build -f Dockerfile.frontend -t finance-todo-frontend:latest .

# Redeploy with new images
helm upgrade --install backend ./k8s/helm/backend --namespace finance-todo-app --wait
helm upgrade --install frontend ./k8s/helm/frontend --namespace finance-todo-app --wait
```

## Cleanup
To remove the deployment and stop Minikube:
```bash
# Uninstall all Helm releases
helm uninstall postgresql -n finance-todo-app
helm uninstall backend -n finance-todo-app
helm uninstall frontend -n finance-todo-app

# Delete the namespace
kubectl delete namespace finance-todo-app

# Stop Minikube
minikube stop
```

## Security Considerations
- Change default passwords in production
- Use Kubernetes secrets for sensitive data
- Implement network policies
- Regularly update base images
- Enable RBAC and proper service accounts