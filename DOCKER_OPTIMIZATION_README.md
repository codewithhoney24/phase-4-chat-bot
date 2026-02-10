# Optimized Docker Configuration for Finance Todo AI Chatbot

## Overview

This optimized Docker configuration improves the performance, security, and reliability of the Finance Todo AI Chatbot application. The setup includes:

- Multi-stage builds for both frontend and backend
- Proper service networking and dependencies
- Health checks for all services
- Security best practices (non-root users)
- Optimized image sizes

## Changes Made

### 1. Frontend Dockerfile (`Dockerfile.frontend.optimized`)
- Implemented multi-stage build to reduce image size
- Added non-root user for security
- Proper environment variable handling for backend connections
- Health check implementation

### 2. Backend Dockerfile (`Dockerfile.backend.optimized`)
- Multi-stage build with dependency caching
- Non-root user for security
- Proper health check implementation
- Optimized Python package installation

### 3. Docker Compose (`docker-compose.yml` and `docker-compose.local.yml`)
- Proper service dependencies (db -> backend -> frontend)
- Network isolation with custom bridge network
- Environment variable configuration for proper frontend-backend communication
- Health checks for all services
- Resource limits and reservations

## Environment Variables

The configuration uses the following environment variables:

### Backend
- `DATABASE_URL`: PostgreSQL connection string
- `OPENAI_API_KEY`: OpenAI API key for AI functionality
- `AUTH_SECRET`: Secret for authentication

### Frontend
- `NEXT_PUBLIC_BACKEND_URL`: URL for backend API calls
- `NEXT_PUBLIC_BASE_URL`: Base URL for the frontend

## Running the Application

### Local Development
```bash
# Build and start services
docker-compose -f docker-compose.local.yml up --build

# Or run in detached mode
docker-compose -f docker-compose.local.yml up -d --build
```

### Production-like Setup
```bash
# Using the main docker-compose file
docker-compose up --build
```

## Service URLs

After starting the services:
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Database: localhost:5432 (internal use only)

## Troubleshooting

### Frontend Shows Placeholder Instead of UI
- Verify that the backend service is running and accessible
- Check that `NEXT_PUBLIC_BACKEND_URL` is set correctly
- Ensure the frontend can reach the backend at `http://backend:8000` internally

### Connection Issues
- Make sure all services are on the same Docker network
- Verify environment variables are properly set
- Check service health status with `docker-compose ps`

### Database Connection Problems
- Ensure the database service is healthy before starting the backend
- Verify database credentials in environment variables
- Check that the database migration has completed

## Health Checks

Each service has health checks configured:
- Frontend: Checks if the main page loads
- Backend: Checks the `/health` endpoint
- Database: Uses `pg_isready` to verify PostgreSQL is accepting connections

## Security Features

- Non-root users for both frontend and backend containers
- Minimal base images (Alpine Linux and slim variants)
- Proper file permissions
- Isolated network for internal service communication

## Performance Optimizations

- Multi-stage builds to reduce final image size
- Layer caching for faster rebuilds
- Resource limits to prevent excessive consumption
- Efficient dependency installation

## Testing the Configuration

Run the test script to verify everything works:

On Unix/Linux/Mac:
```bash
chmod +x test-optimized-config.sh
./test-optimized-config.sh
```

On Windows:
```cmd
test-optimized-config.bat
```