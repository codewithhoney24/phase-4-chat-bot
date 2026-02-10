# PostgreSQL Configuration Guide for Docker Compose

## Problem
The error "Database is uninitialized and superuser password is not specified. You must specify POSTGRES_PASSWORD to a non-empty value for the superuser" occurs when PostgreSQL container starts without a required password.

## Solution

### 1. Essential Environment Variables
PostgreSQL Docker image requires these environment variables for initialization:

```yaml
environment:
  POSTGRES_DB: your_database_name      # Database name (optional, defaults to 'postgres')
  POSTGRES_USER: your_username         # Superuser username (optional, defaults to 'postgres')
  POSTGRES_PASSWORD: your_password     # Superuser password (required for first init)
```

### 2. Best Practices for PostgreSQL Configuration

#### A. Using Environment Variables
```yaml
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: financetodo
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}  # Reads from .env file
    # ... other config
```

#### B. With .env File
Create a `.env` file in your project root:
```
POSTGRES_PASSWORD=your_secure_password
POSTGRES_USER=postgres
POSTGRES_DB=financetodo
DB_PORT=5432
```

#### C. With Health Checks
```yaml
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: financetodo
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d financetodo"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s
```

### 3. Complete Example Configuration

Here's a robust PostgreSQL configuration for Docker Compose:

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: financetodo
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-defaultpassword}
    ports:
      - "${DB_PORT:-5432}:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      # Mount initialization scripts
      - ./init-scripts:/docker-entrypoint-initdb.d:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d financetodo"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 20s
    networks:
      - app-network
    # Resource limits
    deploy:
      resources:
        limits:
          memory: 512M
          cpus: '0.5'

volumes:
  postgres_data:

networks:
  app-network:
    driver: bridge
```

### 4. Troubleshooting Common Issues

#### Issue: Password still not recognized
- Check that your `.env` file is in the same directory as your `docker-compose.yml`
- Verify that the variable name matches exactly
- Make sure Docker Compose loads the .env file: `docker-compose --env-file ./.env up`

#### Issue: Container keeps restarting
- Check logs: `docker-compose logs db`
- Ensure the volume mount is correct
- Verify sufficient disk space

#### Issue: Connection refused
- Wait for health check to pass before connecting
- Use `depends_on` with health conditions:
```yaml
backend:
  depends_on:
    db:
      condition: service_healthy
```

### 5. Security Recommendations

1. **Never hardcode passwords** in the compose file
2. **Use strong passwords** with sufficient complexity
3. **Use secrets for production**:
```yaml
secrets:
  db_password:
    file: ./secrets/db_password.txt
```

4. **Don't expose PostgreSQL port** in production (remove ports mapping or use internal network only)

### 6. Commands to Run

```bash
# Start with specific env file
docker-compose --env-file ./.env up -d

# Or set environment variables directly
POSTGRES_PASSWORD=mypassword docker-compose up -d

# Check logs
docker-compose logs db

# Connect to database
docker-compose exec db psql -U postgres -d financetodo
```

### 7. Alternative: Using Docker Secrets (Production)

For production environments, consider using Docker secrets:

```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: financetodo
      POSTGRES_USER: postgres
    command: >
      bash -c "
        export POSTGRES_PASSWORD_FILE=/run/secrets/db_password &&
        docker-entrypoint.sh postgres
      "
    secrets:
      - db_password
    # ... rest of config

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

This approach keeps sensitive data out of environment variables and provides better security.