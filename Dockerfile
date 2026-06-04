FROM node:22-alpine

WORKDIR /app

# Install dependencies
RUN apk add --no-cache \
    curl \
    tini

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install pnpm and dependencies
RUN npm install -g pnpm && \
    pnpm install --frozen-lockfile

# Copy application code
COPY . .

# Build TypeScript
RUN pnpm run build

# Create data directories
RUN mkdir -p /app/data /app/cache /app/config

# Expose port
EXPOSE 9118

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:9118/api/health || exit 1

# Use tini to handle signals properly
ENTRYPOINT ["/sbin/tini", "--"]

# Start the server
CMD ["node", "dist/server/index.js"]
