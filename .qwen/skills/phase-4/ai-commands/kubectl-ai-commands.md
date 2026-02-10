# kubectl-ai Commands Used

## Session 1: Helm Chart Generation

### Command 1: Frontend Helm Chart
**Prompt:**
"kubectl-ai, generate a complete Helm chart for my todo frontend with deployment, NodePort service, configmap for environment variables, and resource limits of 200m CPU and 256Mi memory."

**Files Generated:**
- Chart.yaml
- values.yaml
- templates/deployment.yaml
- templates/service.yaml
- templates/configmap.yaml

**Key Configurations:**
- Replicas: 2
- NodePort: 30080
- Resource requests: 100m CPU, 128Mi RAM
- Liveness probe: HTTP GET on /

---

### Command 2: Backend Helm Chart
**Prompt:**
"kubectl-ai, create a Helm chart for my backend API with ClusterIP service, database connection configuration, and HorizontalPodAutoscaler for CPU-based scaling."

**Generated Resources:**
- Deployment with 2 replicas
- ClusterIP service on port 3000
- ConfigMap for DB connection
- Secret for DB credentials
- HPA: min 2, max 5, target 70% CPU

---

### Command 3: Database StatefulSet
**Prompt:**
"kubectl-ai, generate a StatefulSet for PostgreSQL with persistent storage of 5Gi and proper initialization."

**Specifications:**
- Image: postgres:15-alpine
- PVC: 5Gi standard storage class
- Service: ClusterIP headless
- Initialization: schema creation script

---

## Session 2: Deployment Operations

### Command 4: Deploy Full Stack
**Prompt:**
"kubectl-ai, deploy the todo chatbot in this order: database first, then backend after DB is ready, then frontend. Create namespace todo-app if not exists."

**Execution Log:**
```
✅ Namespace 'todo-app' created
✅ Database deployed - 1/1 pods ready (45s)
✅ Backend deployed - 2/2 pods ready (30s)
✅ Frontend deployed - 2/2 pods ready (25s)
```

---

### Command 5: Verify Deployment
**Prompt:**
"kubectl-ai, check the status of all pods in todo-app namespace and verify all services have proper endpoints."

**Results:**
- All pods: Running
- All services: Endpoints assigned
- Frontend accessible: http://192.168.49.2:30080

---

### Command 6: Scaling Backend
**Prompt:**
"kubectl-ai, scale the todo-backend deployment to 3 replicas to handle increased load."

**Action:**
```
Scaled from 2 to 3 replicas
New pod ready in 15 seconds
Load balanced across all 3 pods ✅
```

---

## Session 3: Troubleshooting

### Command 7: Diagnose Pod Failure
**Prompt:**
"kubectl-ai, check why the backend pods are in CrashLoopBackOff state."

**Diagnosis:**
- Issue: Database connection timeout
- Root cause: Database pod not ready when backend started
- Solution: Added initContainer to wait for DB

**Fix Applied:**
Added init container with pg_isready check

---

### Command 8: Network Debugging
**Prompt:**
"kubectl-ai, verify network connectivity between frontend and backend services."

**Test Results:**
```
Frontend → Backend: ✅ Connected
Backend → Database: ✅ Connected
External → Frontend: ✅ Accessible on NodePort
```