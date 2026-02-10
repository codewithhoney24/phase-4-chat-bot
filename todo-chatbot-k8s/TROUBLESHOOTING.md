# Troubleshooting Guide for Todo Chatbot Kubernetes Deployment

## Common Issues and Solutions

### 1. Backend Container Not Accessible
**Symptoms:** 
- Cannot reach backend service on port 8000
- Connection timeouts or refused connections

**Solutions:**
1. Check if the backend pod is running:
   ```bash
   kubectl get pods -n todo-app
   ```
2. Check the backend pod logs:
   ```bash
   kubectl logs -n todo-app deployment/todo-backend
   ```
3. Verify the backend service exists and is correctly configured:
   ```bash
   kubectl get svc -n todo-app todo-backend
   kubectl describe svc -n todo-app todo-backend
   ```
4. Test connectivity from inside the cluster:
   ```bash
   kubectl run test-pod --image=curlimages/curl -it --rm --restart=Never --namespace=todo-app -- curl -v http://todo-backend:8000/health
   ```

### 2. Frontend Port 3000 Not Accessible
**Symptoms:**
- Cannot reach frontend service on port 3000
- Connection timeouts or refused connections

**Solutions:**
1. Check if the frontend pod is running:
   ```bash
   kubectl get pods -n todo-app
   ```
2. Check the frontend pod logs:
   ```bash
   kubectl logs -n todo-app deployment/todo-frontend
   ```
3. Verify the frontend service exists and is correctly configured:
   ```bash
   kubectl get svc -n todo-app todo-frontend
   kubectl describe svc -n todo-app todo-frontend
   ```
4. Access the frontend via NodePort:
   ```bash
   # Get the assigned NodePort
   kubectl get svc -n todo-app todo-frontend
   # Access using minikube IP (if using minikube)
   minikube service -n todo-app todo-frontend --url
   ```

### 3. Database Connection Issues
**Symptoms:**
- Backend reports database connection errors
- Application fails to start due to DB issues

**Solutions:**
1. Check if the database pod is running:
   ```bash
   kubectl get pods -n todo-app
   ```
2. Check the database pod logs:
   ```bash
   kubectl logs -n todo-app statefulset/todo-postgres
   ```
3. Verify the database service exists:
   ```bash
   kubectl get svc -n todo-app todo-postgres
   ```
4. Test database connectivity from backend:
   ```bash
   kubectl exec -it -n todo-app deployment/todo-backend -- bash
   # Inside the pod, test connection
   psql -h todo-postgres -U todo_user -d todo_db
   ```

### 4. General Diagnostics Commands

#### Check all resources in the namespace:
```bash
kubectl get all -n todo-app
```

#### Describe all deployments:
```bash
kubectl describe deployment -n todo-app
```

#### Check events in the namespace:
```bash
kubectl get events -n todo-app --sort-by='.lastTimestamp'
```

#### Port forward to access services locally:
```bash
# Frontend
kubectl port-forward -n todo-app svc/todo-frontend 3000:3000

# Backend
kubectl port-forward -n todo-app svc/todo-backend 8000:8000
```

### 5. Reset and Redeploy

If issues persist, try redeploying:

```bash
# Delete all resources in the namespace
kubectl delete namespace todo-app

# Recreate the namespace
kubectl create namespace todo-app

# Reapply all manifests
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secrets.yaml
kubectl apply -f k8s/postgres.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
```

### 6. Using Helm Charts for Deployment

Instead of applying individual manifests, you can use the Helm charts:

```bash
# Add the Bitnami repository
helm repo add bitnami https://charts.bitnami.com/bitnami
helm repo update

# Install all charts
helm upgrade --install todo-database ./charts/database --namespace todo-app --create-namespace
helm upgrade --install todo-backend ./charts/backend --namespace todo-app
helm upgrade --install todo-frontend ./charts/frontend --namespace todo-app
```