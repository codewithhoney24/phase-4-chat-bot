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