# Finance Todo AI Chatbot - Local Docker Testing

This guide explains how to run the Finance Todo AI Chatbot application locally using Docker Compose.

## Prerequisites

- Docker Desktop installed and running
- Docker Compose installed

## Quick Start

### Windows
Run the batch script:
```cmd
start-local.bat
```

### Linux/Mac
Make the script executable and run it:
```bash
chmod +x start-local.sh
./start-local.sh
```

## Manual Start

Alternatively, you can start the services manually:

1. Create a `.env` file with your environment variables:
```env
OPENAI_API_KEY=your_openai_api_key_here
AUTH_SECRET=your_auth_secret_here
```

2. Start the services:
```bash
docker-compose -f docker-compose-local.yml up -d --build
```

## Services

The application consists of three services:

1. **Database**: PostgreSQL running on port 5432
2. **Backend**: FastAPI application running on port 8000
3. **Frontend**: Next.js application running on port 3000

## Accessing the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Health Check**: http://localhost:8000/health

## Stopping the Application

To stop the services:
```bash
docker-compose -f docker-compose-local.yml down
```

## Troubleshooting

### Database Connection Issues
If you encounter database connection issues, make sure the database service is healthy before the backend starts. The Docker Compose configuration includes health checks to ensure the database is ready.

### Build Issues
If you encounter build issues, try:
```bash
docker-compose -f docker-compose-local.yml build --no-cache
docker-compose -f docker-compose-local.yml up -d
```

### Environment Variables
Make sure to set the required environment variables in your `.env` file:
- `OPENAI_API_KEY`: Your OpenAI API key
- `AUTH_SECRET`: Authentication secret for the application

## Development Notes

- The database data is persisted using Docker volumes
- Changes to the backend/frontend code will require rebuilding the images
- The backend connects to the database using the service name `db` and port 5432
- The frontend connects to the backend using `http://localhost:8000`