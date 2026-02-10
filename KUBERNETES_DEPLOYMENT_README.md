# Finance Todo AI Chatbot - Kubernetes Deployment Guide

## Overview

This document describes how to deploy the Finance Todo AI Chatbot application to a Kubernetes cluster using Helm charts. The application consists of three main components:

1. **Frontend**: Next.js/React application
2. **Backend**: FastAPI application
3. **Database**: PostgreSQL database

## Prerequisites

- Kubernetes cluster (tested with Minikube)
- Helm 3.x installed
- kubectl configured to access the cluster

## Deployment Steps

### 1. Prepare the Namespace

Create a dedicated namespace for the application:

```bash
kubectl create namespace todo-app
```

### 2. Deploy the Database

Install the PostgreSQL database first:

```bash
helm install todo-database ./helm/todo-database --namespace todo-app --wait --timeout 10m
```

### 3. Deploy the Backend

Install the FastAPI backend:

```bash
helm install todo-backend ./helm/todo-backend --namespace todo-app --wait --timeout 10m
```

### 4. Deploy the Frontend

Install the Next.js frontend:

```bash
helm install todo-frontend ./helm/todo-frontend --namespace todo-app --wait --timeout 10m
```

## Verifying the Deployment

Check that all pods are running:

```bash
kubectl get pods -n todo-app
```

You should see output similar to:

```
NAME                            READY   STATUS    RESTARTS   AGE
todo-backend-7cd75c7795-8hq65   1/1     Running   0          5m
todo-backend-7cd75c7795-xnfg4   1/1     Running   0          5m
todo-database-0                 1/1     Running   0          6m
todo-frontend-75f5c6558b-8v4rc  1/1     Running   0          2m
todo-frontend-75f5c6558b-qjhtq  1/1     Running   0          2m
```

Check the services:

```bash
kubectl get svc -n todo-app
```

You should see:

```
NAME            TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)        AGE
todo-backend    ClusterIP   10.101.81.29    <none>        8000/TCP       5m
todo-database   ClusterIP   10.101.35.131   <none>        5432/TCP       6m
todo-frontend   NodePort    10.103.196.81   <none>        80:30081/TCP   2m
```

## Accessing the Application

### Using Minikube

If you're using Minikube, you can access the application using:

```bash
minikube service todo-frontend -n todo-app --url
```

This will provide a URL you can open in your browser.

### Using Port Forwarding

Alternatively, you can use port forwarding to access the services:

```bash
# For the frontend
kubectl port-forward svc/todo-frontend -n todo-app 3000:80

# For the backend
kubectl port-forward svc/todo-backend -n todo-app 8000:8000
```

Then access the frontend at `http://localhost:3000` and the backend at `http://localhost:8000`.

## Troubleshooting

### Pods Stuck in Init State

If backend pods are stuck in `Init:0/1` state, it's likely waiting for the database to be ready. Check:

```bash
kubectl describe pod <backend-pod-name> -n todo-app
```

### Service Not Accessible

If the frontend service is not accessible, verify the NodePort is correctly allocated:

```bash
kubectl describe svc todo-frontend -n todo-app
```

### Checking Logs

To view logs from the pods:

```bash
# Backend logs
kubectl logs -l app.kubernetes.io/name=todo-backend -n todo-app

# Frontend logs
kubectl logs -l app.kubernetes.io/name=todo-frontend -n todo-app

# Database logs
kubectl logs -l app.kubernetes.io/name=todo-database -n todo-app
```

## Scaling

The backend deployment supports horizontal pod autoscaling. You can check the HPA status with:

```bash
kubectl get hpa -n todo-app
```

To manually scale the frontend:

```bash
kubectl scale deployment todo-frontend -n todo-app --replicas=3
```

## Uninstalling

To remove the application:

```bash
helm uninstall todo-frontend -n todo-app
helm uninstall todo-backend -n todo-app
helm uninstall todo-database -n todo-app
kubectl delete namespace todo-app
```

## Architecture

- **Frontend**: Exposed via NodePort service on port 30081
- **Backend**: Internal ClusterIP service on port 8000, accessible only within the cluster
- **Database**: Internal ClusterIP service on port 5432, accessible only within the cluster
- **Communication**: Frontend communicates with backend via `http://todo-backend:8000`, backend connects to database via `postgresql://todo_user:todo_password@todo-database:5432/tododb`

## Security Notes

- Database credentials are stored in plain text in the Helm values
- For production use, consider using Kubernetes secrets for sensitive information
- Network policies are not implemented by default
- The frontend is exposed via NodePort, which may not be ideal for production