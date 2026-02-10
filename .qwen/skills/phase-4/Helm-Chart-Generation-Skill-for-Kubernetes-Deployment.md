# Helm Chart Generation Skill for Kubernetes Deployment

## Skill Purpose
Create production-ready Helm charts for deploying multi-tier applications on Kubernetes.

## Context
- Target: Minikube (local Kubernetes)
- Components: Frontend, Backend, Database
- Requirements: Scalability, health checks, proper resource limits

## Skill Tasks

### Task 1: Create Helm Chart Structure
Generate directory structure for each component:
```yaml
helm/
├── todo-frontend/
│   ├── Chart.yaml
│   ├── values.yaml
│   ├── templates/
│   │   ├── deployment.yaml
│   │   ├── service.yaml
│   │   ├── configmap.yaml
│   │   ├── hpa.yaml
│   │   └── NOTES.txt
│
├── todo-backend/
│   └── [same structure]
│
└── todo-database/
    ├── templates/
    │   ├── statefulset.yaml
    │   ├── service.yaml
    │   ├── pvc.yaml
    │   └── secret.yaml
```

### Task 2: Frontend Helm Chart

**Chart.yaml:**
```yaml
apiVersion: v2
name: todo-frontend
description: Todo Chatbot Frontend
version: 1.0.0
appVersion: "1.0"
```

**values.yaml:**
```yaml
replicaCount: 2
image:
  repository: todo-frontend
  tag: v1.0
  pullPolicy: IfNotPresent

service:
  type: NodePort
  port: 80
  nodePort: 30080

resources:
  requests:
    cpu: 100m
    memory: 128Mi
  limits:
    cpu: 200m
    memory: 256Mi

env:
  API_URL: "http://todo-backend:3000"

healthCheck:
  livenessProbe:
    path: /
    port: 80
  readinessProbe:
    path: /
    port: 80
```

**templates/deployment.yaml:**
Generate with:
- Replica configuration
- Image pull policy
- Environment variables from ConfigMap
- Resource requests/limits
- Liveness/readiness probes
- Rolling update strategy
- Pod labels and selectors

**templates/service.yaml:**
- NodePort service for external access
- Selector matching deployment
- Port configuration

**templates/configmap.yaml:**
- API endpoint configuration
- Feature flags
- Non-sensitive configs

### Task 3: Backend Helm Chart

**values.yaml:**
```yaml
replicaCount: 2
image:
  repository: todo-backend
  tag: v1.0

service:
  type: ClusterIP
  port: 3000

database:
  host: todo-database
  port: 5432
  name: tododb

resources:
  requests:
    cpu: 200m
    memory: 256Mi
  limits:
    cpu: 500m
    memory: 512Mi

autoscaling:
  enabled: true
  minReplicas: 2
  maxReplicas: 5
  targetCPUUtilization: 70
```

**templates/deployment.yaml:**
- Database connection env vars
- Secret references for credentials
- Init containers for DB readiness
- Health check endpoints

**templates/hpa.yaml:**
- HorizontalPodAutoscaler configuration
- Metrics for scaling decisions

### Task 4: Database Helm Chart

**values.yaml:**
```yaml
image:
  repository: postgres
  tag: 15-alpine

persistence:
  enabled: true
  size: 5Gi
  storageClass: standard

credentials:
  username: todouser
  password: changeme123
  database: tododb

resources:
  requests:
    cpu: 200m
    memory: 512Mi
  limits:
    cpu: 500m
    memory: 1Gi
```

**templates/statefulset.yaml:**
- PersistentVolumeClaim
- Volume mounting
- Database initialization
- Ordinal pod naming

**templates/secret.yaml:**
- Base64 encoded credentials
- Database connection strings

### Task 5: kubectl-ai Integration Commands
Provide commands to generate charts:
```bash
# Generate complete Helm chart
kubectl-ai "create helm chart for todo frontend with deployment, service, and configmap"

# Generate specific resources
kubectl-ai "add HorizontalPodAutoscaler to backend chart for CPU-based scaling"

# Validate charts
kubectl-ai "validate helm chart syntax and best practices"

# Install charts
kubectl-ai "install todo-frontend chart in todo-app namespace"
```

### Task 6: Kagent Optimization Commands
```bash
# Analyze resource allocation
kagent "analyze resource requests and limits for optimal cluster usage"

# Security review
kagent "review helm charts for security vulnerabilities and misconfigurations"

# Performance optimization
kagent "suggest helm values optimization for better performance"
```

## Deployment Order Script
```bash
#!/bin/bash
# deploy-all.sh

# 1. Create namespace
kubectl create namespace todo-app

# 2. Deploy database first
helm install todo-db ./helm/todo-database -n todo-app
kubectl wait --for=condition=ready pod -l app=todo-database -n todo-app --timeout=300s

# 3. Deploy backend
helm install todo-backend ./helm/todo-backend -n todo-app
kubectl wait --for=condition=ready pod -l app=todo-backend -n todo-app --timeout=300s

# 4. Deploy frontend
helm install todo-frontend ./helm/todo-frontend -n todo-app
kubectl wait --for=condition=ready pod -l app=todo-frontend -n todo-app --timeout=300s

# 5. Get access URL
echo "Frontend URL: http://$(minikube ip):30080"
```

## Verification Checklist
- [ ] All charts have valid Chart.yaml
- [ ] values.yaml has sensible defaults
- [ ] Resources have requests and limits
- [ ] Health checks configured
- [ ] Services expose correct ports
- [ ] Database has persistent storage
- [ ] Secrets properly encoded
- [ ] NOTES.txt provides useful info

## Success Criteria
- Helm charts install without errors
- All pods reach Ready state
- Services have proper endpoints
- Frontend accessible via NodePort
- Backend connects to database
- HPA scales based on load