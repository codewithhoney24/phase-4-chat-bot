# Finance Todo AI Chatbot - Docker Deployment Guide

## Overview

This guide provides instructions for deploying the Finance Todo AI Chatbot application using Docker and Docker Compose. The application consists of:
- **Frontend**: Next.js application running on port 3000
- **Backend**: FastAPI application running on port 8000
- **Database**: PostgreSQL running on port 5432

## Prerequisites

- Docker Desktop (with Docker Compose)
- At least 4GB of free RAM
- Open ports 3000, 8000, and 5432

## Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd <repository-directory>
```

### 2. Set Up Environment Variables

Create a `.env` file in the root directory with the following content:

```env
# Database Configuration
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=financetodo
DATABASE_URL=postgresql://postgres:your_secure_password@db:5432/financetodo

# API Keys and Secrets
OPENAI_API_KEY=your_openai_api_key_here
AUTH_SECRET=your_auth_secret_here

# Application URLs
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
FRONTEND_VERCEL_URL=https://your-vercel-app.vercel.app
FRONTEND_HF_SPACE_URL=https://your-huggingface-space.hf.space
GITHUB_REPO_URL=https://github.com/your-username/your-repo
```

### 3. Deploy the Application

#### On Linux/macOS:
```bash
chmod +x deploy.sh
./deploy.sh
```

#### On Windows:
Double-click `deploy.bat` or run in Command Prompt:
```cmd
deploy.bat
```

#### Manual Deployment:
```bash
docker-compose -f docker-compose.optimized.yml up --build -d
```

## Docker Compose Files

- `docker-compose.optimized.yml`: Development/Testing environment with health checks
- `docker-compose.prod.yml`: Production-ready configuration with secrets management

## Services

### Frontend (Next.js)
- Built with multi-stage optimization
- Runs as non-root user for security
- Includes health checks
- Serves static assets efficiently

### Backend (FastAPI)
- Built with multi-stage optimization
- Runs as non-root user for security
- Includes health and readiness checks
- Configured with CORS for frontend integration

### Database (PostgreSQL)
- Persistent storage using named volumes
- Health checks to ensure readiness
- Initialization script support

## Security Features

- Non-root users for both frontend and backend containers
- Health checks to ensure service availability
- Resource limits to prevent overconsumption
- Secrets management for sensitive data

## Monitoring and Maintenance

### View Logs
```bash
docker-compose -f docker-compose.optimized.yml logs -f
```

### Check Service Status
```bash
docker-compose -f docker-compose.optimized.yml ps
```

### Stop Services
```bash
docker-compose -f docker-compose.optimized.yml down
```

### Clean Up
```bash
docker-compose -f docker-compose.optimized.yml down -v --remove-orphans
```

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   - Check if ports 3000, 8000, or 5432 are already occupied
   - Stop conflicting services or modify ports in the compose file

2. **Environment Variables Not Loaded**
   - Ensure `.env` file is in the same directory as the compose file
   - Verify environment variable syntax

3. **Database Connection Issues**
   - Check that the database service is healthy
   - Verify database credentials in environment variables

4. **Build Failures**
   - Ensure all dependencies are correctly specified
   - Check Docker daemon has sufficient resources

### Health Checks

Services include health checks that can be monitored:
- Frontend: `http://localhost:3000/api/health`
- Backend: `http://localhost:8000/health`
- Database: Internal health check via Docker

## Production Deployment

For production deployments, use `docker-compose.prod.yml` which includes:
- Enhanced security configurations
- Secrets management
- Resource constraints
- Production-specific environment variables

## Kubernetes Deployment

Kubernetes manifests are available in the `helm/` and `k8s/` directories for production deployments to Kubernetes clusters.

## Performance Tuning

The optimized Dockerfiles and compose files include:
- Multi-stage builds to reduce image size
- Proper resource allocation
- Efficient dependency caching
- Security hardening