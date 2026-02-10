# Kubernetes Deployment for Finance Todo AI Chatbot

This directory contains all the necessary files for deploying the Finance Todo AI Chatbot application on Kubernetes using Minikube.

## Directory Structure
```
k8s/
├── helm/
│   ├── postgresql/
│   │   ├── Chart.yaml
│   │   ├── values.yaml
│   │   └── templates/
│   ├── backend/
│   │   ├── Chart.yaml
│   │   ├── values.yaml
│   │   └── templates/
│   └── frontend/
│       ├── Chart.yaml
│       ├── values.yaml
│       └── templates/
├── manifests/
│   ├── namespace.yaml
│   └── ingress.yaml
├── scripts/
│   ├── setup-minikube.sh
│   ├── deploy-all.sh
│   └── verify-deployment.sh
└── README.md
```

## Prerequisites
- Minikube installed
- kubectl installed
- Helm installed
- Docker installed

## Quick Start
```bash
# Start minikube cluster
./scripts/setup-minikube.sh

# Deploy the application
./scripts/deploy-all.sh

# Verify the deployment
./scripts/verify-deployment.sh
```