@echo off
REM Script to run PostgreSQL with proper environment configuration
REM Make sure you have a .env file with POSTGRES_PASSWORD defined

echo Starting PostgreSQL with proper configuration...

REM Check if .env file exists
if not exist ".env" (
    echo Warning: .env file not found. Creating a temporary one...
    echo POSTGRES_PASSWORD=temppass123 > temp.env
    echo POSTGRES_USER=postgres >> temp.env
    echo POSTGRES_DB=financetodo >> temp.env
    echo DB_PORT=5432 >> temp.env
    docker-compose --env-file temp.env -f docker-compose-postgres-only.yml up -d
    echo Remember to create a proper .env file with secure credentials!
) else (
    echo Using existing .env file...
    docker-compose --env-file .env -f docker-compose-postgres-only.yml up -d
)

echo.
echo PostgreSQL should now be running. Check status with: docker-compose -f docker-compose-postgres-only.yml ps
echo View logs with: docker-compose -f docker-compose-postgres-only.yml logs postgres