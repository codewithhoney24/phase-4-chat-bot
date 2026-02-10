#!/bin/bash
# Script to start the Finance Todo AI Chatbot locally with Docker Compose

echo "Starting Finance Todo AI Chatbot with Docker Compose..."

# Check if .env file exists, if not create a sample one
if [ ! -f .env ]; then
    echo "Creating sample .env file..."
    cat > .env << EOF
# Environment variables for Finance Todo AI Chatbot
OPENAI_API_KEY=your_openai_api_key_here
AUTH_SECRET=your_auth_secret_here
EOF
    echo "Created .env file. Please update it with your actual values."
fi

# Start the services
echo "Starting services..."
docker-compose -f docker-compose-local.yml up -d --build

# Wait for services to be ready
echo "Waiting for services to start..."
sleep 10

# Show status
echo "Services status:"
docker-compose -f docker-compose-local.yml ps

echo ""
echo "Finance Todo AI Chatbot is now running!"
echo "Access the frontend at: http://localhost:3000"
echo "Access the backend at: http://localhost:8000"
echo "Access the database at: http://localhost:5432"