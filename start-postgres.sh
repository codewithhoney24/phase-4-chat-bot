#!/bin/bash
# Script to run PostgreSQL with proper environment configuration
# Make sure you have a .env file with POSTGRES_PASSWORD defined

echo "Starting PostgreSQL with proper configuration..."

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "Warning: .env file not found. Creating a temporary one..."
    cat > temp.env << EOF
POSTGRES_PASSWORD=temppass123
POSTGRES_USER=postgres
POSTGRES_DB=financetodo
DB_PORT=5432
EOF
    docker-compose --env-file temp.env -f docker-compose-postgres-only.yml up -d
    echo "Remember to create a proper .env file with secure credentials!"
else
    echo "Using existing .env file..."
    docker-compose --env-file .env -f docker-compose-postgres-only.yml up -d
fi

echo ""
echo "PostgreSQL should now be running. Check status with: docker-compose -f docker-compose-postgres-only.yml ps"
echo "View logs with: docker-compose -f docker-compose-postgres-only.yml logs postgres"