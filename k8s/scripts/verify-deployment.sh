#!/bin/bash
# Script to verify the deployment of Finance Todo AI Chatbot application

set -e  # Exit immediately if a command exits with a non-zero status

echo "Verifying Finance Todo AI Chatbot application deployment..."

# Check if we're connected to minikube
if ! kubectl cluster-info | grep -q "minikube"; then
    echo "Warning: Not connected to Minikube cluster."
    exit 1
fi

# Set the context to the finance-todo-app namespace
kubectl config set-context --current --namespace=finance-todo-app

# Check pods status
echo "Checking pod statuses..."
kubectl get pods

echo ""
echo "Checking services..."
kubectl get services

echo ""
echo "Checking deployments..."
kubectl get deployments

echo ""
echo "Checking persistent volumes (if any)..."
kubectl get pvc

echo ""
echo "Checking logs for each component..."

# Get logs for PostgreSQL
echo ""
echo "=== PostgreSQL Logs ==="
POSTGRES_POD=$(kubectl get pods -l app.kubernetes.io/name=postgresql -o jsonpath='{.items[0].metadata.name}' 2>/dev/null || echo "")
if [ ! -z "$POSTGRES_POD" ]; then
    kubectl logs $POSTGRES_POD
else
    echo "PostgreSQL pod not found"
fi

# Get logs for Backend
echo ""
echo "=== Backend Logs ==="
BACKEND_POD=$(kubectl get pods -l app.kubernetes.io/name=backend -o jsonpath='{.items[0].metadata.name}' 2>/dev/null || echo "")
if [ ! -z "$BACKEND_POD" ]; then
    kubectl logs $BACKEND_POD
else
    echo "Backend pod not found"
fi

# Get logs for Frontend
echo ""
echo "=== Frontend Logs ==="
FRONTEND_POD=$(kubectl get pods -l app.kubernetes.io/name=frontend -o jsonpath='{.items[0].metadata.name}' 2>/dev/null || echo "")
if [ ! -z "$FRONTEND_POD" ]; then
    kubectl logs $FRONTEND_POD
else
    echo "Frontend pod not found"
fi

echo ""
echo "Verification completed!"
echo ""
echo "Access URLs:"
echo "Frontend: $(minikube service frontend --url -n finance-todo-app 2>/dev/null || echo 'Service not available')"
echo "Backend: $(minikube service backend --url -n finance-todo-app 2>/dev/null || echo 'Service not available')"