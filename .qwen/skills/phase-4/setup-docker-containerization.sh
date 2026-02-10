#!/bin/bash
# Docker Containerization Setup Script for Todo Chatbot

set -e  # Exit on any error

echo "🚀 Starting Docker Containerization Setup for Todo Chatbot..."

# Check if Docker is installed
if ! [ -x "$(command -v docker)" ]; then
  echo "❌ Docker is not installed. Please install Docker first."
  exit 1
fi

# Check if docker-compose is installed
if ! [ -x "$(command -v docker-compose)" ]; then
  echo "⚠️  Docker Compose is not installed. Using 'docker compose' instead..."
  DOCKER_COMPOSE_CMD="docker compose"
else
  DOCKER_COMPOSE_CMD="docker-compose"
fi

echo "✅ Docker is installed."

# Create .dockerignore files if they don't exist
if [ ! -f ".dockerignore" ]; then
  echo "📝 Creating .dockerignore file..."
  cat > .dockerignore << EOF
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
EOF
fi

# Create frontend .dockerignore if it doesn't exist
if [ ! -f "frontend/.dockerignore" ]; then
  echo "📝 Creating frontend/.dockerignore file..."
  mkdir -p frontend
  cat > frontend/.dockerignore << EOF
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
EOF
fi

# Create backend .dockerignore if it doesn't exist
if [ ! -f "backend/.dockerignore" ]; then
  echo "📝 Creating backend/.dockerignore file..."
  mkdir -p backend
  cat > backend/.dockerignore << EOF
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
EOF
fi

# Create or update the frontend Dockerfile
echo "📝 Creating/Updating Dockerfile.frontend..."
cat > Dockerfile.frontend << 'EOF'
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
EOF

# Create or update the backend Dockerfile
echo "📝 Creating/Updating Dockerfile.backend..."
cat > Dockerfile.backend << 'EOF'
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
EOF

# Create or update docker-compose.yml
echo "📝 Creating/Updating docker-compose.yml..."
cat > docker-compose.yml << 'EOF'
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
EOF

# Create a sample init.sql file for PostgreSQL
echo "📝 Creating init.sql for PostgreSQL initialization..."
cat > init.sql << 'EOF'
-- Sample initialization script for PostgreSQL
CREATE TABLE IF NOT EXISTS todos (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert a sample todo
INSERT INTO todos (title) VALUES ('Welcome to the Todo Chatbot!');
EOF

echo "✅ Docker containerization setup completed!"

echo ""
echo "📋 Next steps:"
echo "1. Review the generated Dockerfiles and docker-compose.yml"
echo "2. Update environment variables as needed"
echo "3. Build the images: $DOCKER_COMPOSE_CMD build"
echo "4. Run the application: $DOCKER_COMPOSE_CMD up -d"
echo "5. Access the application at http://localhost:3000"
echo ""

echo "💡 Tips:"
echo "- For production, use stronger passwords and secrets management"
echo "- Consider using multi-platform builds: docker buildx build --platform linux/amd64,linux/arm64 -t myimage ."
echo "- Monitor image sizes and scan for vulnerabilities regularly"
echo "- Use .env files for sensitive information"