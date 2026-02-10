#!/bin/bash
# Script to set up Minikube cluster with required resources and addons

set -e  # Exit immediately if a command exits with a non-zero status

echo "Starting Minikube cluster setup..."

# Check if minikube is installed
if ! command -v minikube &> /dev/null; then
    echo "Error: minikube is not installed. Please install minikube first."
    exit 1
fi

# Check if kubectl is installed
if ! command -v kubectl &> /dev/null; then
    echo "Error: kubectl is not installed. Please install kubectl first."
    exit 1
fi

# Check if helm is installed
if ! command -v helm &> /dev/null; then
    echo "Error: helm is not installed. Please install helm first."
    exit 1
fi

# Start minikube with 4 CPUs and 8GB RAM
echo "Starting Minikube cluster with 4 CPUs and 8GB RAM..."
minikube start --cpus=4 --memory=8192 --disk-size=20g

# Enable required addons
echo "Enabling metrics-server addon..."
minikube addons enable metrics-server

echo "Enabling dashboard addon..."
minikube addons enable dashboard

echo "Minikube cluster setup completed successfully!"
echo ""
echo "To access the dashboard, run: minikube dashboard"
echo "To set Docker environment to Minikube, run: eval \$(minikube docker-env)"