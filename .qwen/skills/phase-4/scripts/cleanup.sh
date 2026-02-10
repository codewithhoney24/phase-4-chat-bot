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