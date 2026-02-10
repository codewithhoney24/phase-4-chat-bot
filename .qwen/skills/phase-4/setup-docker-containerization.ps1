# PowerShell Script for Docker Containerization Setup for Todo Chatbot

Write-Host "🚀 Starting Docker Containerization Setup for Todo Chatbot..." -ForegroundColor Green

# Check if Docker is installed
try {
    $dockerVersion = docker --version 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Docker is not installed. Please install Docker first." -ForegroundColor Red
        exit 1
    }
    Write-Host "✅ Docker is installed: $dockerVersion" -ForegroundColor Green
}
catch {
    Write-Host "❌ Docker is not installed. Please install Docker first." -ForegroundColor Red
    exit 1
}

# Check if docker-compose is available
$composeCmd = "docker compose"  # Default to newer syntax
try {
    $composeVersion = docker compose version 2>$null
    if ($LASTEXITCODE -ne 0) {
        $composeVersion = docker-compose --version 2>$null
        if ($LASTEXITCODE -eq 0) {
            $composeCmd = "docker-compose"
            Write-Host "✅ Docker Compose is available: $composeVersion" -ForegroundColor Green
        } else {
            Write-Host "⚠️  Neither 'docker compose' nor 'docker-compose' is available, but continuing..." -ForegroundColor Yellow
        }
    } else {
        Write-Host "✅ Docker Compose is available: $composeVersion" -ForegroundColor Green
    }
}
catch {
    Write-Host "⚠️  Docker Compose is not available, but continuing..." -ForegroundColor Yellow
}

# Create .dockerignore files if they don't exist
if (!(Test-Path ".dockerignore")) {
    Write-Host "📝 Creating .dockerignore file..." -ForegroundColor Cyan
    @"
node_modules
npm-debug.log
.git
.gitignore
README.md
.env
.nyc_output
coverage
.nyc_output
.coverage
.pytest_cache
__pycache__
*.pyc
*.pyo
*.pyd
.Python
.venv
env
ENV
.vscode
.idea
.DS_Store
Thumbs.db
*.log
dist
build
target
.next
out
"@ | Out-File -FilePath ".dockerignore" -Encoding utf8
}

# Create frontend .dockerignore if it doesn't exist
if (!(Test-Path "frontend/.dockerignore")) {
    Write-Host "📝 Creating frontend/.dockerignore file..." -ForegroundColor Cyan
    if (!(Test-Path "frontend")) {
        New-Item -ItemType Directory -Path "frontend" -Force
    }
@"
# Dependencies
node_modules

# Environment variables
.env.local
.env.production
.env.test

# Next.js
.next
out

# IDE
.vscode
.idea

# OS
.DS_Store
Thumbs.db

# Logs
*.log

# Build outputs
dist
build
target
"@ | Out-File -FilePath "frontend/.dockerignore" -Encoding utf8
}

# Create backend .dockerignore if it doesn't exist
if (!(Test-Path "backend/.dockerignore")) {
    Write-Host "📝 Creating backend/.dockerignore file..." -ForegroundColor Cyan
    if (!(Test-Path "backend")) {
        New-Item -ItemType Directory -Path "backend" -Force
    }
@"
# Dependencies
__pycache__
*.pyc
*.pyo
*.pyd
.Python
.pytest_cache

# Virtual environments
venv
env
ENV

# Environment variables
.env
.env.local
.env.production
.env.test

# Testing
.coverage
htmlcov
.hypothesis

# IDE
.vscode
.idea

# OS
.DS_Store
Thumbs.db

# Logs
*.log

# Docs
docs/_build
"@ | Out-File -FilePath "backend/.dockerignore" -Encoding utf8
}

# Create or update the frontend Dockerfile
Write-Host "📝 Creating/Updating Dockerfile.frontend..." -ForegroundColor Cyan
@"
# Use a specific Node.js LTS version for stability
FROM node:18-alpine AS base
WORKDIR /app
# Set environment variables for Next.js
ENV NODE_ENV=production

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
COPY frontend/package*.json ./
RUN npm ci --only=production

# Rebuild the source code only when needed
FROM base AS builder
RUN apk add --no-cache libc6-compat
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/. .
RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./ 
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=deps --chown=nextjs:nodejs /app/node_modules ./node_modules

USER nextjs
EXPOSE 3000

ENV PORT=3000

CMD ["node", "server.js"]
"@ | Out-File -FilePath "Dockerfile.frontend" -Encoding utf8

# Create or update the backend Dockerfile
Write-Host "📝 Creating/Updating Dockerfile.backend..." -ForegroundColor Cyan
@"
# Use a specific Python version for consistency
FROM python:3.11-slim AS base

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Create non-root user for security
RUN groupadd -r appgroup && useradd -r -g appgroup appuser

# Copy and install Python dependencies
COPY backend/requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY backend/ .

# Change ownership to non-root user
RUN chown -R appuser:appgroup /app
USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
"@ | Out-File -FilePath "Dockerfile.backend" -Encoding utf8

# Create or update docker-compose.yml
Write-Host "📝 Creating/Updating docker-compose.yml..." -ForegroundColor Cyan
@"
version: '3.8'

services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:8000
    depends_on:
      - backend
    restart: unless-stopped
    networks:
      - app-network

  backend:
    build:
      context: .
      dockerfile: Dockerfile.backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/todo_db
      - SECRET_KEY=your-secret-key-here
    depends_on:
      db:
        condition: service_healthy
    restart: unless-stopped
    networks:
      - app-network

  db:
    image: postgres:15-alpine
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: todo_db
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d todo_db"]
      interval: 10s
      timeout: 5s
      retries: 5
    restart: unless-stopped
    networks:
      - app-network

volumes:
  postgres_data:

networks:
  app-network:
    driver: bridge
"@ | Out-File -FilePath "docker-compose.yml" -Encoding utf8

# Create a sample init.sql file for PostgreSQL
Write-Host "📝 Creating init.sql for PostgreSQL initialization..." -ForegroundColor Cyan
@"
-- Sample initialization script for PostgreSQL
CREATE TABLE IF NOT EXISTS todos (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert a sample todo
INSERT INTO todos (title) VALUES ('Welcome to the Todo Chatbot!');
"@ | Out-File -FilePath "init.sql" -Encoding utf8

Write-Host "✅ Docker containerization setup completed!" -ForegroundColor Green

Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Yellow
Write-Host "1. Review the generated Dockerfiles and docker-compose.yml"
Write-Host "2. Update environment variables as needed"
Write-Host "3. Build the images: $composeCmd build"
Write-Host "4. Run the application: $composeCmd up -d"
Write-Host "5. Access the application at http://localhost:3000"

Write-Host ""
Write-Host "💡 Tips:" -ForegroundColor Magenta
Write-Host "- For production, use stronger passwords and secrets management"
Write-Host "- Consider using multi-platform builds: docker buildx build --platform linux/amd64,linux/arm64 -t myimage ."
Write-Host "- Monitor image sizes and scan for vulnerabilities regularly"
Write-Host "- Use .env files for sensitive information"