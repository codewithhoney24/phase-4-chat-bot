# Minikube Deployment Orchestration Skill

## Skill Purpose
Automate complete setup and deployment of Todo Chatbot on local Minikube cluster.

## Context
- Environment: Local development machine
- Cluster: Minikube with Docker driver
- Goal: Fully automated deployment with zero manual intervention

## Skill Tasks

### Task 1: Minikube Setup Script
**File:** `scripts/setup-minikube.sh`
```bash
#!/bin/bash
set -e

echo "🚀 Setting up Minikube for Todo Chatbot deployment..."

# Check prerequisites
command -v minikube >/dev/null 2>&1 || { echo "❌ Minikube not installed"; exit 1; }
command -v kubectl >/dev/null 2>&1 || { echo "❌ kubectl not installed"; exit 1; }
command -v helm >/dev/null 2>&1 || { echo "❌ Helm not installed"; exit 1; }

# Start Minikube with appropriate resources
echo "📦 Starting Minikube cluster..."
minikube start \
  --driver=docker \
  --cpus=4 \
  --memory=8192 \
  --disk-size=20g \
  --kubernetes-version=v1.28.0

# Enable required addons
echo "🔌 Enabling Minikube addons..."
minikube addons enable metrics-server
minikube addons enable dashboard
minikube addons enable ingress

# Verify cluster
echo "✅ Verifying cluster health..."
kubectl cluster-info
kubectl get nodes

echo "✅ Minikube setup complete!"
```

### Task 2: Docker Image Build and Load Script
**File:** `scripts/build-and-load-images.sh`
```bash
#!/bin/bash
set -e

echo "🏗️  Building Docker images..."

# Set Minikube Docker environment
eval $(minikube docker-env)

# Build frontend image
echo "📦 Building frontend image..."
docker build -t todo-frontend:v1.0 ./frontend
# OR use Gordon:
# docker ai "build optimized image for frontend app tagged as todo-frontend:v1.0"

# Build backend image
echo "📦 Building backend image..."
docker build -t todo-backend:v1.0 ./backend
# OR use Gordon:
# docker ai "build production-ready backend image tagged as todo-backend:v1.0"

# Verify images
echo "✅ Verifying images..."
docker images | grep todo-

# Image optimization with Gordon
echo "🔍 Analyzing images with Gordon..."
docker ai "analyze todo-frontend:v1.0 for optimization opportunities"
docker ai "scan todo-backend:v1.0 for security vulnerabilities"

echo "✅ Images built and loaded into Minikube!"
```

### Task 3: Complete Deployment Script
**File:** `scripts/deploy-all.sh`
```bash
#!/bin/bash
set -e

NAMESPACE="todo-app"

echo "🚀 Deploying Todo Chatbot to Minikube..."

# Create namespace
echo "📁 Creating namespace: $NAMESPACE"
kubectl create namespace $NAMESPACE --dry-run=client -o yaml | kubectl apply -f -

# Deploy Database
echo "💾 Deploying PostgreSQL database..."
helm upgrade --install todo-db ./helm/todo-database \
  --namespace $NAMESPACE \
  --wait \
  --timeout 5m

# OR use kubectl-ai:
# kubectl-ai "deploy postgres database using helm chart in todo-app namespace with 5Gi storage"

# Verify database is ready
echo "⏳ Waiting for database to be ready..."
kubectl wait --for=condition=ready pod -l app=todo-database -n $NAMESPACE --timeout=300s

# Deploy Backend
echo "🔧 Deploying Backend API..."
helm upgrade --install todo-backend ./helm/todo-backend \
  --namespace $NAMESPACE \
  --wait \
  --timeout 5m

# OR use kubectl-ai:
# kubectl-ai "deploy backend with 2 replicas connecting to todo-database in todo-app namespace"

# Verify backend is ready
echo "⏳ Waiting for backend to be ready..."
kubectl wait --for=condition=ready pod -l app=todo-backend -n $NAMESPACE --timeout=300s

# Deploy Frontend
echo "🎨 Deploying Frontend..."
helm upgrade --install todo-frontend ./helm/todo-frontend \
  --namespace $NAMESPACE \
  --wait \
  --timeout 5m

# OR use kubectl-ai:
# kubectl-ai "deploy frontend with NodePort service on port 30080 in todo-app namespace"

# Verify frontend is ready
echo "⏳ Waiting for frontend to be ready..."
kubectl wait --for=condition=ready pod -l app=todo-frontend -n $NAMESPACE --timeout=300s

# Get deployment status
echo "📊 Deployment Status:"
kubectl get all -n $NAMESPACE

# Get access URL
MINIKUBE_IP=$(minikube ip)
echo ""
echo "✅ Deployment Complete!"
echo "🌐 Access Todo Chatbot at: http://$MINIKUBE_IP:30080"
echo ""
echo "📊 Monitor with: kubectl get pods -n $NAMESPACE -w"
echo "📈 Dashboard: minikube dashboard"
```

### Task 4: Verification Script
**File:** `scripts/verify-deployment.sh`
```bash
#!/bin/bash

NAMESPACE="todo-app"

echo "🔍 Verifying Todo Chatbot Deployment..."

# Check namespace
echo "📁 Namespace: $NAMESPACE"
kubectl get namespace $NAMESPACE

# Check pods
echo ""
echo "📦 Pods Status:"
kubectl get pods -n $NAMESPACE

# Check services
echo ""
echo "🌐 Services:"
kubectl get svc -n $NAMESPACE

# Check deployments
echo ""
echo "🚀 Deployments:"
kubectl get deployments -n $NAMESPACE

# Check HPA
echo ""
echo "📊 HorizontalPodAutoscaler:"
kubectl get hpa -n $NAMESPACE

# Check PVC
echo ""
echo "💾 PersistentVolumeClaims:"
kubectl get pvc -n $NAMESPACE

# Use kubectl-ai for health check
echo ""
echo "🏥 Health Check with kubectl-ai:"
# kubectl-ai "check health of all pods in todo-app namespace"

# Use Kagent for analysis
echo ""
echo "📈 Cluster Analysis with Kagent:"
# kagent "analyze todo-app namespace for performance and resource usage"

# Test connectivity
echo ""
echo "🔗 Testing Connectivity:"
FRONTEND_POD=$(kubectl get pod -n $NAMESPACE -l app=todo-frontend -o jsonpath='{.items[0].metadata.name}')
BACKEND_POD=$(kubectl get pod -n $NAMESPACE -l app=todo-backend -o jsonpath='{.items[0].metadata.name}')

echo "Frontend to Backend:"
kubectl exec -n $NAMESPACE $FRONTEND_POD -- wget -qO- http://todo-backend:3000/health || echo "❌ Failed"

echo "Backend to Database:"
kubectl exec -n $NAMESPACE $BACKEND_POD -- nc -zv todo-database 5432 || echo "❌ Failed"

# Get logs
echo ""
echo "📝 Recent Logs:"
echo "Frontend:"
kubectl logs -n $NAMESPACE $FRONTEND_POD --tail=10
echo ""
echo "Backend:"
kubectl logs -n $NAMESPACE $BACKEND_POD --tail=10

# Access information
echo ""
echo "✅ Verification Complete!"
echo "🌐 Frontend URL: http://$(minikube ip):30080"
```

### Task 5: Troubleshooting Script
**File:** `scripts/troubleshoot.sh`
```bash
#!/bin/bash

NAMESPACE="todo-app"

echo "🔧 Troubleshooting Todo Chatbot Deployment..."

# Check pod status
echo "📦 Pod Status:"
kubectl get pods -n $NAMESPACE -o wide

# Check events
echo ""
echo "📋 Recent Events:"
kubectl get events -n $NAMESPACE --sort-by='.lastTimestamp' | tail -20

# Describe failing pods
echo ""
echo "🔍 Investigating Failed Pods:"
FAILED_PODS=$(kubectl get pods -n $NAMESPACE --field-selector=status.phase!=Running -o jsonpath='{.items[*].metadata.name}')
for pod in $FAILED_PODS; do
  echo "--- Pod: $pod ---"
  kubectl describe pod $pod -n $NAMESPACE | grep -A 10 "Events:"
done

# Use kubectl-ai for diagnosis
echo ""
echo "🤖 kubectl-ai Diagnosis:"
# kubectl-ai "check why pods are failing in todo-app namespace"
# kubectl-ai "diagnose network connectivity issues in todo-app"

# Use Kagent for root cause analysis
echo ""
echo "🧠 Kagent Analysis:"
# kagent "analyze cluster health and identify root cause of failures"
# kagent "check resource constraints causing pod failures"

# Check resource usage
echo ""
echo "📊 Resource Usage:"
kubectl top nodes
kubectl top pods -n $NAMESPACE

# Common fixes
echo ""
echo "💡 Common Solutions:"
echo "1. Restart failed pods: kubectl delete pod <pod-name> -n $NAMESPACE"
echo "2. Check logs: kubectl logs <pod-name> -n $NAMESPACE"
echo "3. Recreate deployment: helm uninstall <release> -n $NAMESPACE && helm install ..."
echo "4. Check Minikube status: minikube status"
echo "5. Restart Minikube: minikube stop && minikube start"
```

### Task 6: Cleanup Script
**File:** `scripts/cleanup.sh`
```bash
#!/bin/bash

NAMESPACE="todo-app"

echo "🧹 Cleaning up Todo Chatbot deployment..."

# Uninstall Helm releases
echo "📦 Uninstalling Helm releases..."
helm uninstall todo-frontend -n $NAMESPACE || true
helm uninstall todo-backend -n $NAMESPACE || true
helm uninstall todo-db -n $NAMESPACE || true

# Delete namespace
echo "🗑️  Deleting namespace..."
kubectl delete namespace $NAMESPACE || true

# Clean up Minikube images (optional)
read -p "Delete Docker images from Minikube? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  eval $(minikube docker-env)
  docker rmi todo-frontend:v1.0 todo-backend:v1.0 || true
fi

echo "✅ Cleanup complete!"
```

## AI Agent Integration Points

### Gordon Commands
```bash
# Before deployment
docker ai "verify all images are ready for deployment"
docker ai "suggest resource limits based on image analysis"

# During deployment
docker ai "monitor image pull status"
```

### kubectl-ai Commands
```bash
# Deployment
kubectl-ai "deploy complete todo chatbot stack in correct order"
kubectl-ai "verify all services have healthy endpoints"

# Scaling
kubectl-ai "scale backend to 3 replicas for load testing"

# Troubleshooting
kubectl-ai "why is the frontend pod not connecting to backend?"
```

### Kagent Commands
```bash
# Pre-deployment
kagent "check if cluster has sufficient resources for deployment"

# Post-deployment
kagent "analyze deployment health and performance"
kagent "suggest optimizations for better resource usage"
kagent "set up alerts for pod failures"
```

## Success Criteria
- ✅ Minikube starts without errors
- ✅ All images build and load successfully
- ✅ Database deploys and reaches Ready state
- ✅ Backend connects to database
- ✅ Frontend deploys and is accessible
- ✅ All health checks pass
- ✅ Application is functional end-to-end
- ✅ No pods in CrashLoopBackOff or Error state

## Rollback Procedure
```bash
# Quick rollback
helm rollback todo-frontend -n todo-app
helm rollback todo-backend -n todo-app

# Complete rollback
./scripts/cleanup.sh
./scripts/deploy-all.sh
```