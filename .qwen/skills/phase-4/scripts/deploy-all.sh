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