#!/bin/bash
# deploy.sh - Script to deploy the Todo Chatbot application to Kubernetes

set -e  # Exit immediately if a command exits with a non-zero status

NAMESPACE="todo-app"

echo "Creating namespace: $NAMESPACE"
kubectl create namespace $NAMESPACE --dry-run=client -o yaml | kubectl apply -f -

echo "Adding Bitnami repository for PostgreSQL chart"
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update

echo "Installing database chart..."
helm upgrade --install todo-database ./charts/database --namespace $NAMESPACE --wait --timeout 10m

echo "Installing backend chart..."
helm upgrade --install todo-backend ./charts/backend --namespace $NAMESPACE --wait --timeout 5m

echo "Installing frontend chart..."
helm upgrade --install todo-frontend ./charts/frontend --namespace $NAMESPACE --wait --timeout 5m

echo "Deployment completed successfully!"
echo ""
echo "Services deployed:"
kubectl get svc -n $NAMESPACE

echo ""
echo "Pods status:"
kubectl get pods -n $NAMESPACE

echo ""
echo "To access the frontend, use port forwarding:"
echo "kubectl port-forward -n $NAMESPACE svc/todo-frontend 3000:3000"
echo ""
echo "To access the backend, use port forwarding:"
echo "kubectl port-forward -n $NAMESPACE svc/todo-backend 8000:8000"