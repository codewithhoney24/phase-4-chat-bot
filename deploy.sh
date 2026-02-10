#!/bin/bash
# Deployment script for Finance Todo AI Chatbot

set -e  # Exit immediately if a command exits with a non-zero status

echo "🚀 Starting Finance Todo AI Chatbot deployment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "⚠️  docker-compose not found. Trying 'docker compose' (Docker Desktop v2.0.0.0+)"
    if ! command -v docker compose &> /dev/null; then
        echo "❌ Neither 'docker-compose' nor 'docker compose' found. Please install Docker Compose."
        exit 1
    fi
    COMPOSE_CMD="docker compose"
else
    COMPOSE_CMD="docker-compose"
fi

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | xargs)
    echo "✅ Environment variables loaded from .env"
else
    echo "⚠️  No .env file found. Using default values."
fi

# Create secrets directory if it doesn't exist
mkdir -p secrets

# Check for required environment variables
MISSING_VARS=()
if [ -z "$OPENAI_API_KEY" ] && [ ! -f "secrets/openai_api_key.txt" ]; then
    MISSING_VARS+=("OPENAI_API_KEY")
fi

if [ -z "$AUTH_SECRET" ] && [ ! -f "secrets/auth_secret.txt" ]; then
    MISSING_VARS+=("AUTH_SECRET")
fi

if [ ${#MISSING_VARS[@]} -ne 0 ]; then
    echo "❌ Missing required environment variables: ${MISSING_VARS[*]}"
    echo "Please set them in your .env file or create corresponding secret files in the secrets/ directory."
    exit 1
fi

# Build and start services
echo "🏗️  Building and starting services..."
$COMPOSE_CMD -f docker-compose.optimized.yml up --build -d

# Wait for services to be healthy
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service health
for service in db backend frontend; do
    echo "🔍 Checking health of $service..."
    timeout 30 bash -c "while [[ \$($COMPOSE_CMD ps $service | grep -c '(healthy)') -eq 0 ]]; do sleep 2; echo -n '.'; done"
    if [[ $($COMPOSE_CMD ps $service | grep -c '(healthy)') -ne 0 ]]; then
        echo " ✅ $service is healthy"
    else
        echo " ❌ $service failed to become healthy"
    fi
done

# Display service status
echo ""
echo "📋 Service Status:"
$COMPOSE_CMD -f docker-compose.optimized.yml ps

# Show application URLs
echo ""
echo "🌐 Application URLs:"
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8000"
echo "Health:   http://localhost:8000/health"
echo ""

echo "✅ Deployment completed successfully!"
echo ""
echo "💡 To view logs: $COMPOSE_CMD -f docker-compose.optimized.yml logs -f"
echo "💡 To stop services: $COMPOSE_CMD -f docker-compose.optimized.yml down"