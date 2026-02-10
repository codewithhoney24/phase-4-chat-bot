#!/bin/bash
# Script to build and test the optimized Docker configuration

echo "Building optimized Finance Todo AI Chatbot containers..."

# Build the containers
docker-compose -f docker-compose.local.yml build

echo "Starting services..."
# Start the services in detached mode
docker-compose -f docker-compose.local.yml up -d

echo "Waiting for services to start..."
sleep 30

# Check the status of the containers
echo "Checking container status..."
docker-compose -f docker-compose.local.yml ps

# Check logs for any issues
echo "Checking backend logs..."
docker-compose -f docker-compose.local.yml logs backend

echo "Checking frontend logs..."
docker-compose -f docker-compose.local.yml logs frontend

echo ""
echo "Services should now be available at:"
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8000"
echo ""
echo "To view logs in real-time, run: docker-compose -f docker-compose.local.yml logs -f"
echo "To stop services, run: docker-compose -f docker-compose.local.yml down"