#!/bin/bash
# verify-deployment.sh - Script to verify the Todo Chatbot application deployment

set -e  # Exit immediately if a command exits with a non-zero status

NAMESPACE="todo-app"

echo "Verifying deployment in namespace: $NAMESPACE"

echo ""
echo "Checking namespace exists..."
if ! kubectl get namespace $NAMESPACE &> /dev/null; then
    echo "ERROR: Namespace $NAMESPACE does not exist!"
    exit 1
fi

echo ""
echo "Checking pods status..."
PODS=$(kubectl get pods -n $NAMESPACE --no-headers=true | wc -l)
if [ "$PODS" -eq 0 ]; then
    echo "WARNING: No pods found in namespace $NAMESPACE"
else
    echo "Found $PODS pod(s)"
    kubectl get pods -n $NAMESPACE
fi

echo ""
echo "Checking services..."
SERVICES=$(kubectl get svc -n $NAMESPACE --no-headers=true | wc -l)
if [ "$SERVICES" -eq 0 ]; then
    echo "WARNING: No services found in namespace $NAMESPACE"
else
    echo "Found $SERVICES service(s)"
    kubectl get svc -n $NAMESPACE
fi

echo ""
echo "Checking deployments..."
DEPLOYMENTS=$(kubectl get deployments -n $NAMESPACE --no-headers=true | wc -l)
if [ "$DEPLOYMENTS" -eq 0 ]; then
    echo "WARNING: No deployments found in namespace $NAMESPACE"
else
    echo "Found $DEPLOYMENTS deployment(s)"
    kubectl get deployments -n $NAMESPACE
fi

echo ""
echo "Checking pod statuses in detail..."
for pod in $(kubectl get pods -n $NAMESPACE -o jsonpath='{.items[*].metadata.name}'); do
    STATUS=$(kubectl get pod $pod -n $NAMESPACE -o jsonpath='{.status.phase}')
    READY=$(kubectl get pod $pod -n $NAMESPACE -o jsonpath='{.status.containerStatuses[*].ready}' | tr ' ' '\n' | grep -c true)
    TOTAL=$(kubectl get pod $pod -n $NAMESPACE -o jsonpath='{.status.containerStatuses[*].ready}' | wc -w)
    
    echo "Pod: $pod - Status: $STATUS - Ready: $READY/$TOTAL"
    
    if [ "$STATUS" != "Running" ] || [ "$READY" -ne "$TOTAL" ]; then
        echo "  Pod $pod has issues. Checking logs..."
        kubectl logs $pod -n $NAMESPACE
    fi
done

echo ""
echo "Testing service connectivity..."
FRONTEND_SVC=$(kubectl get svc todo-frontend -n $NAMESPACE --no-headers -o custom-columns=":spec.clusterIP" 2>/dev/null || echo "not-found")
BACKEND_SVC=$(kubectl get svc todo-backend -n $NAMESPACE --no-headers -o custom-columns=":spec.clusterIP" 2>/dev/null || echo "not-found")

if [ "$FRONTEND_SVC" != "not-found" ] && [ "$FRONTEND_SVC" != "" ]; then
    echo "Frontend service IP: $FRONTEND_SVC"
else
    echo "Frontend service not found or not accessible"
fi

if [ "$BACKEND_SVC" != "not-found" ] && [ "$BACKEND_SVC" != "" ]; then
    echo "Backend service IP: $BACKEND_SVC"
else
    echo "Backend service not found or not accessible"
fi

echo ""
echo "Verification completed!"