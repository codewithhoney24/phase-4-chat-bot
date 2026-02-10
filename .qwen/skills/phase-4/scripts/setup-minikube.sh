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