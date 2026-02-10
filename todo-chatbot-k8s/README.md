# Todo Chatbot Kubernetes Deployment Guide

## Overview
This project contains all necessary files to deploy the Finance Todo AI Chatbot application to Kubernetes with the following components:
- Frontend: Next.js application (port 3000)
- Backend: FastAPI application (port 8000) 
- Database: PostgreSQL (port 5432)

## Prerequisites
- Kubernetes cluster (Minikube, Kind, or cloud provider)
- Helm 3.x
- kubectl
- Docker (if building images locally)

## Quick Start with Helm

1. **Add required Helm repositories:**
```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update
```

2. **Create the namespace:**
```bash
kubectl create namespace todo-app
```

3. **Install all components:**
```bash
# Install database
helm upgrade --install todo-database ./charts/database --namespace todo-app --create-namespace

# Install backend
helm upgrade --install todo-backend ./charts/backend --namespace todo-app

# Install frontend
helm upgrade --install todo-frontend ./charts/frontend --namespace todo-app
```

## Alternative: Deploy with Manifests

Apply all Kubernetes manifests directly:

```bash
kubectl apply -f k8s/
```

## Accessing the Applications

### Via Port Forwarding
```bash
# Frontend
kubectl port-forward -n todo-app svc/todo-frontend 3000:3000

# Backend
kubectl port-forward -n todo-app svc/todo-backend 8000:8000
```

Then access:
- Frontend: http://localhost:3000
- Backend: http://localhost:8000

### Via NodePort (Helm or Manifests)
```bash
# Get the NodePort for frontend
kubectl get svc todo-frontend -n todo-app

# If using Minikube
minikube service -n todo-app todo-frontend --url
```

## Verification

Run the verification script to check deployment status:
```bash
./scripts/test-deployment.sh
```

## Troubleshooting

Refer to the TROUBLESHOOTING.md file for common issues and solutions.

## Cleaning Up

To remove all resources:
```bash
# If using Helm
helm uninstall todo-frontend -n todo-app
helm uninstall todo-backend -n todo-app
helm uninstall todo-database -n todo-app

# If using manifests
kubectl delete -f k8s/

# Remove namespace
kubectl delete namespace todo-app
```