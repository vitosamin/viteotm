import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';

// Load environment variables
dotenv.config();

// Import routes and modules
import { setupRoutes } from './routes-v2';
import { ConfigManager } from './modules/config';
import { MediaAggregator } from './modules/aggregator';
import { CacheManager } from './modules/cache';
import { Database } from './modules/database';
import { logger } from './utils/logger';

// Initialize Express app
const app: Express = express();
const PORT = parseInt(process.env.PORT || '9116', 10);
const HOST = process.env.HOST || '0.0.0.0';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Global error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`Error: ${err.message}`, err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    status: err.status || 500,
  });
});

// Initialize services
let configManager: ConfigManager | null = null;
let mediaAggregator: MediaAggregator | null = null;
let cacheManager: CacheManager | null = null;
let database: Database | null = null;

async function initializeServices() {
  try {
    logger.info('Initializing services...');

    // Initialize configuration
    configManager = new ConfigManager(path.join(process.cwd(), 'config', 'init.conf'));
    const config = configManager.getConfig();
    logger.info('Configuration loaded', { port: config.listen.port });

    // Initialize database
    database = new Database(path.join(process.cwd(), 'data', 'lampac.db'));
    await database.initialize();
    logger.info('Database initialized');

    // Initialize cache
    cacheManager = new CacheManager(config.cache.ttl || 3600);
    logger.info('Cache manager initialized');

    // Initialize media aggregator
    mediaAggregator = new MediaAggregator(configManager, cacheManager, database);
    await mediaAggregator.initialize();
    logger.info('Media aggregator initialized');

    logger.info('All services initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize services', error);
    process.exit(1);
  }
}

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Setup API routes (will be set up after services initialize)
let apiRouter: any = null;
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  if (!apiRouter) {
    apiRouter = setupRoutes(mediaAggregator as any, database as any, configManager as any);
  }
  apiRouter(req, res, next);
});

// Serve static files (optional)
const publicDir = path.join(process.cwd(), 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
}

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    path: req.path,
  });
});

// Start server
async function startServer() {
  try {
    await initializeServices();

    app.listen(PORT, HOST, () => {
      logger.info(`Server running at http://${HOST}:${PORT}`);
      logger.info('Press Ctrl+C to stop');
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

// Properly type the exports
function getMediaAggregator(): MediaAggregator | null {
  return mediaAggregator;
}

function getDatabase(): Database | null {
  return database;
}

function getConfigManager(): ConfigManager | null {
  return configManager;
}

function getCacheManager(): CacheManager | null {
  return cacheManager;
}

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start the server
startServer();

// Export getters for services
export { getMediaAggregator, getDatabase, getConfigManager, getCacheManager };

export { app, mediaAggregator, database, configManager, cacheManager };
