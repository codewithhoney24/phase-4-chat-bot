#!/bin/bash
# Main deployment script for Finance Todo AI Chatbot on Minikube

set -e  # Exit immediately if a command exits with a non-zero status

echo "=================================================="
echo "Finance Todo AI Chatbot - Kubernetes Deployment"
echo "=================================================="
echo ""

# Function to display usage
usage() {
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  setup     - Setup Minikube cluster with required resources and addons"
    echo "  deploy    - Deploy the application to Minikube"
    echo "  verify    - Verify the deployment"
    echo "  all       - Run setup, deploy, and verify in sequence"
    echo "  help      - Show this help message"
    echo ""
}

# Check if a command was provided
if [ $# -eq 0 ]; then
    usage
    exit 1
fi

case $1 in
    setup)
        echo "Setting up Minikube cluster..."
        chmod +x ./scripts/setup-minikube.sh
        ./scripts/setup-minikube.sh
        ;;
    deploy)
        echo "Deploying application..."
        chmod +x ./scripts/deploy-all.sh
        ./scripts/deploy-all.sh
        ;;
    verify)
        echo "Verifying deployment..."
        chmod +x ./scripts/verify-deployment.sh
        ./scripts/verify-deployment.sh
        ;;
    all)
        echo "Running complete deployment process..."
        chmod +x ./scripts/setup-minikube.sh
        chmod +x ./scripts/deploy-all.sh
        chmod +x ./scripts/verify-deployment.sh
        
        echo "Step 1: Setting up Minikube cluster..."
        ./scripts/setup-minikube.sh
        
        echo ""
        echo "Step 2: Building and deploying application..."
        ./scripts/deploy-all.sh
        
        echo ""
        echo "Step 3: Verifying deployment..."
        ./scripts/verify-deployment.sh
        
        echo ""
        echo "Complete deployment process finished!"
        ;;
    help|*)
        usage
        exit 1
        ;;
esac

echo ""
echo "Deployment process completed successfully!"