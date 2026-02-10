#!/bin/bash
# Script to deploy the Finance Todo AI Chatbot application to Minikube

set -e  # Exit immediately if a command exits with a non-zero status

echo "Starting deployment of Finance Todo AI Chatbot application..."

# Check if we're connected to minikube
if ! kubectl cluster-info | grep -q "minikube"; then
    echo "Warning: Not connected to Minikube cluster. Please run: eval \$(minikube docker-env)"
    read -p "Continue anyway? (y/n): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Create the namespace
echo "Creating namespace..."
kubectl apply -f manifests/namespace.yaml

# Set the context to the new namespace
kubectl config set-context --current --namespace=finance-todo-app

# Build Docker images in minikube environment
echo "Building Docker images in Minikube environment..."
eval $(minikube docker-env)
docker build -f ../Dockerfile.backend -t finance-todo-backend:latest ..
docker build -f ../Dockerfile.frontend -t finance-todo-frontend:latest ..

# Deploy PostgreSQL using Helm chart
echo "Deploying PostgreSQL..."
helm upgrade --install postgresql ./helm/postgresql --namespace finance-todo-app --wait --timeout 10m

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL to be ready..."
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=postgresql -n finance-todo-app --timeout=300s

# Deploy Backend using Helm chart
echo "Deploying Backend..."
helm upgrade --install backend ./helm/backend --namespace finance-todo-app --wait --timeout 10m

# Wait for Backend to be ready
echo "Waiting for Backend to be ready..."
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=backend -n finance-todo-app --timeout=300s

# Deploy Frontend using Helm chart
echo "Deploying Frontend..."
helm upgrade --install frontend ./helm/frontend --namespace finance-todo-app --wait --timeout 10m

# Wait for Frontend to be ready
echo "Waiting for Frontend to be ready..."
kubectl wait --for=condition=ready pod -l app.kubernetes.io/name=frontend -n finance-todo-app --timeout=300s

echo "Application deployed successfully!"
echo ""
echo "Access the application:"
echo "Frontend: $(minikube service frontend --url -n finance-todo-app)"
echo "Backend: $(minikube service backend --url -n finance-todo-app)"
echo "PostgreSQL: postgresql-postgresql:5432 (within cluster)"