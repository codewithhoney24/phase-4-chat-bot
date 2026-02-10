#!/bin/bash
# deploy-all.sh - Complete deployment script for Todo Chatbot on Minikube

set -e  # Exit on any error

echo "🚀 Starting Todo Chatbot deployment on Minikube..."

# Step 1: Verify prerequisites
echo "🔍 Checking prerequisites..."
command -v minikube >/dev/null 2>&1 || { echo "❌ Minikube is not installed"; exit 1; }
command -v kubectl >/dev/null 2>&1 || { echo "❌ kubectl is not installed"; exit 1; }
command -v helm >/dev/null 2>&1 || { echo "❌ Helm is not installed"; exit 1; }

# Step 2: Start Minikube cluster
echo "☸️  Starting Minikube cluster..."
minikube start --driver=docker --cpus=4 --memory=8192 --disk-size=20g

# Enable required addons
minikube addons enable metrics-server
minikube addons enable dashboard

# Step 3: Set Docker environment to Minikube
echo "🐳 Setting Docker environment to Minikube..."
eval $(minikube docker-env)

# Step 4: Build Docker images using Gordon-like optimization
echo "🏗️  Building Docker images..."
docker build -t todo-frontend:v1.0 -f ./frontend/Dockerfile ./frontend
docker build -t todo-backend:v1.0 -f ./backend/Dockerfile ./backend

echo "✅ Images built successfully"

# Step 5: Create namespace
echo "📁 Creating namespace: todo-app"
kubectl create namespace todo-app --dry-run=client -o yaml | kubectl apply -f -

# Step 6: Deploy using kubectl-ai-like commands
echo "📡 Deploying applications..."

# Deploy database first
echo "💾 Deploying database..."
helm install todo-db ./helm/todo-database --namespace todo-app --wait --timeout 10m

# Wait for database to be ready
kubectl wait --for=condition=ready pod -l app=todo-database -n todo-app --timeout=300s

# Deploy backend
echo "🔧 Deploying backend..."
helm install todo-backend ./helm/todo-backend --namespace todo-app --wait --timeout 10m

# Wait for backend to be ready
kubectl wait --for=condition=ready pod -l app=todo-backend -n todo-app --timeout=300s

# Deploy frontend
echo "🎨 Deploying frontend..."
helm install todo-frontend ./helm/todo-frontend --namespace todo-app --wait --timeout 10m

# Wait for frontend to be ready
kubectl wait --for=condition=ready pod -l app=todo-frontend -n todo-app --timeout=300s

# Step 7: Verify deployment
echo "✅ Verifying deployment..."
kubectl get pods -n todo-app
kubectl get svc -n todo-app

# Get the Minikube IP and display access URL
MINIKUBE_IP=$(minikube ip)
echo ""
echo "🎉 Deployment completed successfully!"
echo "🌐 Access the Todo Chatbot at: http://$MINIKUBE_IP:30080"
echo ""
echo "📊 You can access the Kubernetes dashboard with: minikube dashboard"

# Step 8: Run verification tests
echo "🧪 Running basic functionality tests..."
sleep 10  # Give some time for services to be fully ready

# Test if frontend is accessible
if curl -f http://$MINIKUBE_IP:30080 >/dev/null 2>&1; then
    echo "✅ Frontend is accessible"
else
    echo "⚠️  Frontend may not be accessible yet, please check manually"
fi

echo "✅ Deployment process completed!"