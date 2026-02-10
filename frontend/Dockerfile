# Multi-stage optimized build for frontend
# Stage 1: Install dependencies based on the lockfile
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

# Stage 2: Build the application with environment variables
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Replace the mock API calls with actual backend calls during build
RUN sed -i 's|http://localhost:8000|http://backend:8000|g' ./app/api/chat/route.ts || true
RUN sed -i 's|NEXT_PUBLIC_BACKEND_URL|http://backend:8000|g' ./app/api/chat/route.ts || true

RUN npm run build

# Stage 3: Production runner with security enhancements
FROM node:20-alpine AS runner
WORKDIR /app

# Set environment variables
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy the standalone output from builder
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost:3000/health || exit 1

# Labels for metadata
LABEL maintainer="Finance Todo AI Chatbot Team" \
      version="1.0" \
      description="Optimized frontend service for Finance Todo AI Chatbot"

# Run the standalone server
CMD ["node", "server.js"]