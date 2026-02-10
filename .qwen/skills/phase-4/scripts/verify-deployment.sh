#!/bin/bash

NAMESPACE="todo-app"

echo "🔍 Verifying Todo Chatbot Deployment..."

# Check namespace
echo "📁 Namespace: $NAMESPACE"
kubectl get namespace $NAMESPACE

# Check pods
echo ""
echo "📦 Pods Status:"
kubectl get pods -n $NAMESPACE

# Check services
echo ""
echo "🌐 Services:"
kubectl get svc -n $NAMESPACE

# Check deployments
echo ""
echo "🚀 Deployments:"
kubectl get deployments -n $NAMESPACE

# Check HPA
echo ""
echo "📊 HorizontalPodAutoscaler:"
kubectl get hpa -n $NAMESPACE

# Check PVC
echo ""
echo "💾 PersistentVolumeClaims:"
kubectl get pvc -n $NAMESPACE

# Use kubectl-ai for health check
echo ""
echo "🏥 Health Check with kubectl-ai:"
# kubectl-ai "check health of all pods in todo-app namespace"

# Use Kagent for analysis
echo ""
echo "📈 Cluster Analysis with Kagent:"
# kagent "analyze todo-app namespace for performance and resource usage"

# Test connectivity
echo ""
echo "🔗 Testing Connectivity:"
FRONTEND_POD=$(kubectl get pod -n $NAMESPACE -l app=todo-frontend -o jsonpath='{.items[0].metadata.name}')
BACKEND_POD=$(kubectl get pod -n $NAMESPACE -l app=todo-backend -o jsonpath='{.items[0].metadata.name}')

echo "Frontend to Backend:"
kubectl exec -n $NAMESPACE $FRONTEND_POD -- wget -qO- http://todo-backend:3000/health || echo "❌ Failed"

echo "Backend to Database:"
kubectl exec -n $NAMESPACE $BACKEND_POD -- nc -zv todo-database 5432 || echo "❌ Failed"

# Get logs
echo ""
echo "📝 Recent Logs:"
echo "Frontend:"
kubectl logs -n $NAMESPACE $FRONTEND_POD --tail=10
echo ""
echo "Backend:"
kubectl logs -n $NAMESPACE $BACKEND_POD --tail=10

# Access information
echo ""
echo "✅ Verification Complete!"
echo "🌐 Frontend URL: http://$(minikube ip):30080"