#!/bin/bash

NAMESPACE="todo-app"

echo "🔧 Troubleshooting Todo Chatbot Deployment..."

# Check pod status
echo "📦 Pod Status:"
kubectl get pods -n $NAMESPACE -o wide

# Check events
echo ""
echo "📋 Recent Events:"
kubectl get events -n $NAMESPACE --sort-by='.lastTimestamp' | tail -20

# Describe failing pods
echo ""
echo "🔍 Investigating Failed Pods:"
FAILED_PODS=$(kubectl get pods -n $NAMESPACE --field-selector=status.phase!=Running -o jsonpath='{.items[*].metadata.name}')
for pod in $FAILED_PODS; do
  echo "--- Pod: $pod ---"
  kubectl describe pod $pod -n $NAMESPACE | grep -A 10 "Events:"
done

# Use kubectl-ai for diagnosis
echo ""
echo "🤖 kubectl-ai Diagnosis:"
# kubectl-ai "check why pods are failing in todo-app namespace"
# kubectl-ai "diagnose network connectivity issues in todo-app"

# Use Kagent for root cause analysis
echo ""
echo "🧠 Kagent Analysis:"
# kagent "analyze cluster health and identify root cause of failures"
# kagent "check resource constraints causing pod failures"

# Check resource usage
echo ""
echo "📊 Resource Usage:"
kubectl top nodes
kubectl top pods -n $NAMESPACE

# Common fixes
echo ""
echo "💡 Common Solutions:"
echo "1. Restart failed pods: kubectl delete pod <pod-name> -n $NAMESPACE"
echo "2. Check logs: kubectl logs <pod-name> -n $NAMESPACE"
echo "3. Recreate deployment: helm uninstall <release> -n $NAMESPACE && helm install ..."
echo "4. Check Minikube status: minikube status"
echo "5. Restart Minikube: minikube stop && minikube start"