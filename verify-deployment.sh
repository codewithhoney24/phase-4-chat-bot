#!/bin/bash
# Verification script for Finance Todo AI Chatbot deployment

echo "🔍 Verifying Finance Todo AI Chatbot deployment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running"
    exit 1
fi

# Set compose command
if command -v docker-compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
elif command -v docker compose &> /dev/null; then
    COMPOSE_CMD="docker compose"
else
    echo "❌ Neither docker-compose nor docker compose found"
    exit 1
fi

# Check if services are running
echo "📋 Checking service status..."
SERVICES=$($COMPOSE_CMD -f docker-compose.optimized.yml ps --format "table {{.Name}}\t{{.Status}}" 2>/dev/null)

if [ $? -ne 0 ]; then
    echo "❌ Could not retrieve service status"
    exit 1
fi

echo "$SERVICES"
echo ""

# Extract service statuses
FRONTEND_STATUS=$($COMPOSE_CMD -f docker-compose.optimized.yml ps frontend --format "{{.Status}}" 2>/dev/null)
BACKEND_STATUS=$($COMPOSE_CMD -f docker-compose.optimized.yml ps backend --format "{{.Status}}" 2>/dev/null)
DB_STATUS=$($COMPOSE_CMD -f docker-compose.optimized.yml ps db --format "{{.Status}}" 2>/dev/null)

# Check if services are running
FAILED_SERVICES=()
if [[ ! "$FRONTEND_STATUS" =~ "Up" ]]; then
    FAILED_SERVICES+=("frontend")
fi
if [[ ! "$BACKEND_STATUS" =~ "Up" ]]; then
    FAILED_SERVICES+=("backend")
fi
if [[ ! "$DB_STATUS" =~ "Up" ]]; then
    FAILED_SERVICES+=("database")
fi

if [ ${#FAILED_SERVICES[@]} -eq 0 ]; then
    echo "✅ All services are running"
    
    # Test endpoints
    echo ""
    echo "📡 Testing endpoints..."
    
    # Test backend health
    if curl -sf http://localhost:8000/health > /dev/null 2>&1; then
        echo "✅ Backend health check passed"
    else
        echo "❌ Backend health check failed"
    fi
    
    # Test frontend accessibility
    if curl -sf http://localhost:3000 > /dev/null 2>&1; then
        echo "✅ Frontend is accessible"
    else
        echo "❌ Frontend is not accessible"
    fi
    
    # Test backend root endpoint
    if curl -sf http://localhost:8000/ > /dev/null 2>&1; then
        echo "✅ Backend root endpoint is accessible"
    else
        echo "❌ Backend root endpoint is not accessible"
    fi
    
    echo ""
    echo "🎉 Deployment verification completed successfully!"
    echo "🌐 Access the application at:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend:  http://localhost:8000"
    echo "   Health:   http://localhost:8000/health"
    
else
    echo "❌ The following services are not running: ${FAILED_SERVICES[*]}"
    echo "🔧 Try restarting with: $COMPOSE_CMD -f docker-compose.optimized.yml up -d"
    exit 1
fi