#!/bin/bash
# test-deployment.sh - Comprehensive test script for Todo Chatbot deployment

set -e  # Exit immediately if a command exits with a non-zero status

NAMESPACE="todo-app"
TIMEOUT=300  # 5 minutes timeout for deployment readiness

echo "Starting Todo Chatbot deployment verification..."

# Function to check if a resource is ready
wait_for_resource() {
    local resource_type=$1
    local resource_name=$2
    local timeout=${3:-300}
    local count=0
    
    echo "Waiting for $resource_type/$resource_name to be ready..."
    
    while [ $count -lt $timeout ]; do
        if kubectl get $resource_type $resource_name -n $NAMESPACE &>/dev/null; then
            if [ "$resource_type" = "pod" ]; then
                status=$(kubectl get pod $resource_name -n $NAMESPACE -o jsonpath='{.status.phase}')
                if [ "$status" = "Running" ]; then
                    ready_count=$(kubectl get pod $resource_name -n $NAMESPACE -o jsonpath='{.status.containerStatuses[0].ready}')
                    if [ "$ready_count" = "true" ]; then
                        echo "$resource_type/$resource_name is ready"
                        return 0
                    fi
                fi
            elif [ "$resource_type" = "deployment" ]; then
                desired_replicas=$(kubectl get deployment $resource_name -n $NAMESPACE -o jsonpath='{.spec.replicas}')
                ready_replicas=$(kubectl get deployment $resource_name -n $NAMESPACE -o jsonpath='{.status.readyReplicas}')
                if [ "$desired_replicas" = "$ready_replicas" ] && [ "$ready_replicas" != "0" ]; then
                    echo "$resource_type/$resource_name is ready"
                    return 0
                fi
            elif [ "$resource_type" = "statefulset" ]; then
                desired_replicas=$(kubectl get statefulset $resource_name -n $NAMESPACE -o jsonpath='{.spec.replicas}')
                ready_replicas=$(kubectl get statefulset $resource_name -n $NAMESPACE -o jsonpath='{.status.readyReplicas}')
                if [ "$desired_replicas" = "$ready_replicas" ] && [ "$ready_replicas" != "0" ]; then
                    echo "$resource_type/$resource_name is ready"
                    return 0
                fi
            fi
        fi
        
        sleep 5
        count=$((count + 5))
    done
    
    echo "Timeout waiting for $resource_type/$resource_name to be ready"
    return 1
}

# Check if namespace exists
echo "Checking if namespace '$NAMESPACE' exists..."
if ! kubectl get namespace $NAMESPACE &>/dev/null; then
    echo "Namespace $NAMESPACE does not exist. Creating it..."
    kubectl create namespace $NAMESPACE
fi

# Check all deployments
echo ""
echo "=== Checking Deployments ==="
deployments=(todo-backend todo-frontend)
for deployment in "${deployments[@]}"; do
    if kubectl get deployment $deployment -n $NAMESPACE &>/dev/null; then
        echo "✓ Deployment $deployment exists"
        wait_for_resource deployment $deployment $TIMEOUT
    else
        echo "✗ Deployment $deployment does not exist"
    fi
done

# Check StatefulSet for database
echo ""
echo "=== Checking StatefulSets ==="
if kubectl get statefulset todo-postgres -n $NAMESPACE &>/dev/null; then
    echo "✓ StatefulSet todo-postgres exists"
    wait_for_resource statefulset todo-postgres $TIMEOUT
else
    echo "✗ StatefulSet todo-postgres does not exist"
fi

# Check all services
echo ""
echo "=== Checking Services ==="
services=(todo-frontend todo-backend todo-postgres)
for service in "${services[@]}"; do
    if kubectl get svc $service -n $NAMESPACE &>/dev/null; then
        echo "✓ Service $service exists"
        # Get service details
        kubectl get svc $service -n $NAMESPACE
    else
        echo "✗ Service $service does not exist"
    fi
done

# Check all pods
echo ""
echo "=== Checking Pods ==="
pods=$(kubectl get pods -n $NAMESPACE -o jsonpath='{.items[*].metadata.name}')
if [ -z "$pods" ]; then
    echo "✗ No pods found in namespace $NAMESPACE"
else
    for pod in $pods; do
        echo "Checking pod: $pod"
        status=$(kubectl get pod $pod -n $NAMESPACE -o jsonpath='{.status.phase}')
        ready_status=$(kubectl get pod $pod -n $NAMESPACE -o jsonpath='{range .status.containerStatuses[*]}{.ready}{"\n"}{end}' | grep -c true)
        total_containers=$(kubectl get pod $pod -n $NAMESPACE -o jsonpath='{len .status.containerStatuses}')
        
        echo "  Status: $status, Ready: $ready_status/$total_containers"
        
        if [ "$status" != "Running" ] || [ "$ready_status" -ne "$total_containers" ]; then
            echo "  Getting logs for $pod:"
            kubectl logs $pod -n $NAMESPACE
        fi
    done
fi

# Test service connectivity
echo ""
echo "=== Testing Service Connectivity ==="

# Test backend service
echo "Testing backend service connectivity..."
BACKEND_IP=$(kubectl get svc todo-backend -n $NAMESPACE -o jsonpath='{.spec.clusterIP}' 2>/dev/null || echo "not-found")
if [ "$BACKEND_IP" != "not-found" ] && [ -n "$BACKEND_IP" ]; then
    echo "Backend service IP: $BACKEND_IP"
    
    # Try to connect to backend from a test pod
    echo "Attempting to connect to backend service..."
    kubectl run test-backend-connectivity --image=curlimages/curl -n $NAMESPACE --rm -it --restart=Never \
        -- curl -s -o /dev/null -w "%{http_code}" http://todo-backend:8000/health || echo "Failed to test backend"
else
    echo "Backend service not found or not accessible"
fi

# Test frontend service
echo "Testing frontend service connectivity..."
FRONTEND_IP=$(kubectl get svc todo-frontend -n $NAMESPACE -o jsonpath='{.spec.clusterIP}' 2>/dev/null || echo "not-found")
if [ "$FRONTEND_IP" != "not-found" ] && [ -n "$FRONTEND_IP" ]; then
    echo "Frontend service IP: $FRONTEND_IP"
    
    # Try to connect to frontend from a test pod
    echo "Attempting to connect to frontend service..."
    kubectl run test-frontend-connectivity --image=curlimages/curl -n $NAMESPACE --rm -it --restart=Never \
        -- curl -s -o /dev/null -w "%{http_code}" http://todo-frontend:3000/ || echo "Failed to test frontend"
else
    echo "Frontend service not found or not accessible"
fi

# Test database connectivity from backend
echo "Testing database connectivity from backend..."
if kubectl get pod -n $NAMESPACE -l app=todo-backend --no-headers -o custom-columns=":metadata.name" &>/dev/null; then
    BACKEND_POD=$(kubectl get pod -n $NAMESPACE -l app=todo-backend --no-headers -o custom-columns=":metadata.name" | head -n 1)
    echo "Testing DB connection from backend pod: $BACKEND_POD"
    
    # Check if psql is available in the backend container
    kubectl exec -n $NAMESPACE $BACKEND_POD -- sh -c "which psql >/dev/null 2>&1 && echo 'psql available' || echo 'psql not available'" || echo "Could not check psql in backend pod"
else
    echo "No backend pod found to test database connectivity"
fi

# Show final status summary
echo ""
echo "=== Final Status Summary ==="
echo "Namespace: $NAMESPACE"
echo "Deployments:"
kubectl get deployments -n $NAMESPACE
echo ""
echo "StatefulSets:"
kubectl get statefulsets -n $NAMESPACE
echo ""
echo "Services:"
kubectl get svc -n $NAMESPACE
echo ""
echo "Pods:"
kubectl get pods -n $NAMESPACE

echo ""
echo "Deployment verification completed!"

# Provide access instructions
echo ""
echo "=== Access Instructions ==="
echo "To access the frontend externally, use the NodePort:"
NODEPORT=$(kubectl get svc todo-frontend -n $NAMESPACE -o jsonpath='{.spec.ports[0].nodePort}' 2>/dev/null || echo "not-assigned")
if [ "$NODEPORT" != "not-assigned" ]; then
    MINIKUBE_IP=$(minikube ip 2>/dev/null || echo "minikube-not-running")
    if [ "$MINIKUBE_IP" != "minikube-not-running" ]; then
        echo "Minikube: http://$MINIKUBE_IP:$NODEPORT"
    else
        echo "NodePort: $NODEPORT (access via your cluster's node IP)"
    fi
else
    echo "Frontend NodePort not assigned"
fi

echo ""
echo "To access services via port forwarding:"
echo "Frontend: kubectl port-forward -n $NAMESPACE svc/todo-frontend 3000:3000"
echo "Backend: kubectl port-forward -n $NAMESPACE svc/todo-backend 8000:8000"