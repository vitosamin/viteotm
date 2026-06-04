import { Router, Request, Response } from 'express';
import { MediaAggregator } from './modules/aggregator';
import { Database } from './modules/database';
import { ConfigManager } from './modules/config';
import { logger } from './utils/logger';

export function setupRoutes(
  aggregator: MediaAggregator,
  database: Database,
  configManager: ConfigManager
): Router {
  const router = Router();

  // Categories endpoint
  router.get('/categories', async (req: Request, res: Response) => {
    try {
      const categories = await aggregator.getCategories();
      res.json(categories);
    } catch (error) {
      logger.error('Error fetching categories', error);
      res.status(500).json({ error: 'Failed to fetch categories' });
    }
  });

  // Search endpoint
  router.get('/search', async (req: Request, res: Response) => {
    try {
      const { q, limit = 20 } = req.query;

      if (!q || typeof q !== 'string') {
        return res.status(400).json({ error: 'Query parameter "q" is required' });
      }

      const results = await aggregator.search(q, parseInt(limit as string) || 20);
      res.json(results);
    } catch (error) {
      logger.error('Error searching', error);
      res.status(500).json({ error: 'Search failed' });
    }
  });

  // Get media by ID
  router.get('/media/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const media = await aggregator.getMediaById(id);

      if (!media) {
        return res.status(404).json({ error: 'Media not found' });
      }

      res.json(media);
    } catch (error) {
      logger.error('Error fetching media', error);
      res.status(500).json({ error: 'Failed to fetch media' });
    }
  });

  // Get media sources
  router.get('/sources/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const sources = await aggregator.getMediaSources(id);
      res.json(sources);
    } catch (error) {
      logger.error('Error fetching sources', error);
      res.status(500).json({ error: 'Failed to fetch sources' });
    }
  });

  // Get media by category
  router.get('/category/:categoryId', async (req: Request, res: Response) => {
    try {
      const { categoryId } = req.params;
      const { page = 1, limit = 20 } = req.query;

      const media = await aggregator.getMediaByCategory(
        categoryId,
        parseInt(page as string) || 1,
        parseInt(limit as string) || 20
      );

      res.json(media);
    } catch (error) {
      logger.error('Error fetching media by category', error);
      res.status(500).json({ error: 'Failed to fetch media' });
    }
  });

  // Provider status endpoint
  router.get('/providers', (req: Request, res: Response) => {
    try {
      const providers = aggregator.getProviders();
      const status = aggregator.getProviderStatus();

      res.json({
        providers,
        status,
      });
    } catch (error) {
      logger.error('Error fetching provider status', error);
      res.status(500).json({ error: 'Failed to fetch provider status' });
    }
  });

  // Bookmarks endpoints
  router.get('/bookmarks', async (req: Request, res: Response) => {
    try {
      const bookmarks = await database.getBookmarks();
      res.json(bookmarks);
    } catch (error) {
      logger.error('Error fetching bookmarks', error);
      res.status(500).json({ error: 'Failed to fetch bookmarks' });
    }
  });

  router.post('/bookmarks', async (req: Request, res: Response) => {
    try {
      const { id, mediaId, title, poster } = req.body;

      if (!id || !mediaId || !title) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      await database.addBookmark({
        id,
        mediaId,
        title,
        poster,
        addedAt: Date.now(),
      });

      res.json({ success: true });
    } catch (error) {
      logger.error('Error adding bookmark', error);
      res.status(500).json({ error: 'Failed to add bookmark' });
    }
  });

  router.delete('/bookmarks/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await database.removeBookmark(id);
      res.json({ success: true });
    } catch (error) {
      logger.error('Error removing bookmark', error);
      res.status(500).json({ error: 'Failed to remove bookmark' });
    }
  });

  // History endpoints
  router.get('/history', async (req: Request, res: Response) => {
    try {
      const history = await database.getHistory();
      res.json(history);
    } catch (error) {
      logger.error('Error fetching history', error);
      res.status(500).json({ error: 'Failed to fetch history' });
    }
  });

  router.post('/history', async (req: Request, res: Response) => {
    try {
      const { id, mediaId, title, position, duration } = req.body;

      if (!id || !mediaId || !title) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      await database.addHistoryEntry({
        id,
        mediaId,
        title,
        timestamp: Date.now(),
        position,
        duration,
      });

      res.json({ success: true });
    } catch (error) {
      logger.error('Error adding history entry', error);
      res.status(500).json({ error: 'Failed to add history entry' });
    }
  });

  // Configuration endpoint
  router.get('/config', (req: Request, res: Response) => {
    try {
      const config = configManager.getConfig();
      const providers = aggregator.getProviders();

      // Return only public configuration
      res.json({
        providers,
        version: process.env.npm_package_version || '1.0.0',
      });
    } catch (error) {
      logger.error('Error fetching config', error);
      res.status(500).json({ error: 'Failed to fetch config' });
    }
  });

  // Stream proxy endpoint (placeholder)
  router.get('/proxy/stream', (req: Request, res: Response) => {
    try {
      const { url } = req.query;

      if (!url || typeof url !== 'string') {
        return res.status(400).json({ error: 'URL parameter is required' });
      }

      // In a real implementation, this would proxy the stream
      // For now, just return the URL
      res.json({ url });
    } catch (error) {
      logger.error('Error proxying stream', error);
      res.status(500).json({ error: 'Failed to proxy stream' });
    }
  });

  return router;
}
