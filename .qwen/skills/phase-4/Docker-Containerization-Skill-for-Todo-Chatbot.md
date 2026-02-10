# Docker Containerization Skill for Todo Chatbot

## Skill Purpose
Generate production-ready Dockerfiles and docker-compose configurations for multi-tier applications.

## Context
- Application: Todo Chatbot (Frontend + Backend + Database)
- Target: Local Kubernetes deployment via Minikube
- Requirement: Multi-stage builds, security, optimization

## Skill Tasks

### Task 1: Analyze Application Structure
Before creating Dockerfiles, analyze:
- Frontend framework (React/Vue/Next.js)
- Backend framework (Node.js/Python/FastAPI)
- Database type (PostgreSQL/MongoDB)
- Dependencies and build requirements
- Environment variables needed

### Task 2: Generate Frontend Dockerfile
Create a multi-stage Dockerfile with:
```dockerfile
# Stage 1: Build
- Use appropriate Node/npm version
- Copy package files first (layer caching)
- Install dependencies
- Build production bundle
- Remove dev dependencies

# Stage 2: Production
- Use lightweight base (nginx/node alpine)
- Copy only production artifacts
- Set up health checks
- Configure proper permissions
- Expose correct port
```

### Task 3: Generate Backend Dockerfile
Create optimized Dockerfile with:
```dockerfile
# Build stage
- Dependency installation
- Code compilation if needed

# Production stage
- Minimal base image
- Non-root user setup
- Environment variable handling
- Health check endpoint
- Logging configuration
```

### Task 4: Create docker-compose.yaml
For local testing before Kubernetes:
```yaml
services:
  frontend:
    - Build configuration
    - Port mapping
    - Environment variables
    - Depends on backend
    
  backend:
    - Build configuration
    - Database connection
    - API port exposure
    - Depends on database
    
  database:
    - Volume mounting
    - Initialization scripts
    - Credential management
```

### Task 5: Generate .dockerignore
Optimize build context:
- node_modules
- .git
- Documentation files
- Test files
- Development configs

## Output Format
Generate each file with:
1. Complete file content
2. Explanation of key decisions
3. Security considerations
4. Optimization techniques used
5. Commands to build and test

## Gordon Integration Commands
After generating Dockerfiles, provide Gordon commands:
```bash
# Build optimization
docker ai "optimize this Dockerfile for size and security"

# Image analysis
docker ai "scan this image for vulnerabilities"

# Multi-platform build
docker ai "build this image for both amd64 and arm64"
```

## Verification Steps
1. Build images locally
2. Run containers with docker-compose
3. Test application functionality
4. Check image sizes
5. Scan for security issues

## Success Criteria
- Images build without errors
- Total image size < 500MB combined
- No critical security vulnerabilities
- Application runs correctly in containers
- Health checks pass