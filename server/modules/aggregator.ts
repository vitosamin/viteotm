import { ConfigManager } from './config';
import { CacheManager } from './cache';
import { Database } from './database';
import { ProviderRegistry } from './providers/provider-registry';
import { logger } from '../utils/logger';

export interface Media {
  id: string;
  title: string;
  description: string;
  poster: string;
  backdrop: string;
  type: 'movie' | 'series' | 'live';
  year: number;
  rating: number;
  genres: string[];
  sources: Source[];
  episodes?: Episode[];
}

export interface Source {
  id: string;
  provider: string;
  title: string;
  url: string;
  quality: 'SD' | 'HD' | 'FHD' | '4K';
  type: 'direct' | 'torrent' | 'stream';
}

export interface Episode {
  id: string;
  number: number;
  season: number;
  title: string;
  description: string;
  sources: Source[];
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'movie' | 'series' | 'live';
}

export class MediaAggregator {
  private configManager: ConfigManager;
  private cacheManager: CacheManager;
  private database: Database;
  private providerRegistry: ProviderRegistry | null = null;

  constructor(configManager: ConfigManager, cacheManager: CacheManager, database: Database) {
    this.configManager = configManager;
    this.cacheManager = cacheManager;
    this.database = database;
  }

  async initialize(): Promise<void> {
    logger.info('Initializing media aggregator');
    
    const config = this.configManager.getConfig();
    
    // Initialize provider registry
    this.providerRegistry = new ProviderRegistry(config.providers);
    await this.providerRegistry.initialize();
    
    logger.info('Media aggregator initialized');
  }

  async getCategories(): Promise<Category[]> {
    const cacheKey = 'categories';
    const cached = this.cacheManager.get<Category[]>(cacheKey);

    if (cached) {
      return cached;
    }

    const categories: Category[] = [
      {
        id: 'movies',
        name: 'Movies',
        description: 'Popular movies',
        icon: 'film',
        type: 'movie',
      },
      {
        id: 'series',
        name: 'TV Series',
        description: 'Popular TV series',
        icon: 'tv',
        type: 'series',
      },
      {
        id: 'live',
        name: 'Live TV',
        description: 'Live television channels',
        icon: 'broadcast',
        type: 'live',
      },
      {
        id: 'anime',
        name: 'Anime',
        description: 'Anime series and movies',
        icon: 'sparkles',
        type: 'series',
      },
    ];

    this.cacheManager.set(cacheKey, categories, 3600);
    return categories;
  }

  async search(query: string, limit: number = 20): Promise<Media[]> {
    const cacheKey = `search:${query}:${limit}`;
    const cached = this.cacheManager.get<Media[]>(cacheKey);

    if (cached) {
      return cached;
    }

    if (!this.providerRegistry) {
      logger.error('Provider registry not initialized');
      return [];
    }

    try {
      const searchResults = await this.providerRegistry.search(query, limit);
      
      // Convert search results to Media objects
      const mediaResults: Media[] = searchResults.map((result) => ({
        id: result.id,
        title: result.title,
        description: result.description,
        poster: result.poster,
        backdrop: result.backdrop,
        type: result.type,
        year: result.year,
        rating: result.rating,
        genres: result.genres,
        sources: [],
      }));

      logger.info(`Search for "${query}" returned ${mediaResults.length} results`);
      this.cacheManager.set(cacheKey, mediaResults, 600);
      return mediaResults;
    } catch (error) {
      logger.error(`Search failed for "${query}"`, error);
      return [];
    }
  }

  async getMediaById(id: string): Promise<Media | null> {
    const cacheKey = `media:${id}`;
    const cached = this.cacheManager.get<Media>(cacheKey);

    if (cached) {
      return cached;
    }

    if (!this.providerRegistry) {
      logger.error('Provider registry not initialized');
      return null;
    }

    try {
      const details = await this.providerRegistry.getDetails(id);

      if (details) {
        const media: Media = {
          id: details.id,
          title: details.title,
          description: details.description,
          poster: details.poster,
          backdrop: details.backdrop,
          type: details.type,
          year: details.year,
          rating: details.rating,
          genres: details.genres,
          sources: [],
        };

        this.cacheManager.set(cacheKey, media, 1800);
        return media;
      }
    } catch (error) {
      logger.error(`Failed to fetch media ${id}`, error);
    }

    return null;
  }

  async getMediaSources(id: string): Promise<Source[]> {
    const cacheKey = `sources:${id}`;
    const cached = this.cacheManager.get<Source[]>(cacheKey);

    if (cached) {
      return cached;
    }

    if (!this.providerRegistry) {
      logger.error('Provider registry not initialized');
      return [];
    }

    try {
      const providerSources = await this.providerRegistry.getSources(id);

      const sources: Source[] = providerSources.map((ps) => ({
        id: ps.id,
        provider: ps.provider,
        title: ps.title,
        url: ps.url,
        quality: ps.quality,
        type: ps.type,
      }));

      logger.info(`Found ${sources.length} sources for media ${id}`);
      this.cacheManager.set(cacheKey, sources, 1800);
      return sources;
    } catch (error) {
      logger.error(`Failed to fetch sources for ${id}`, error);
      return [];
    }
  }

  async getMediaByCategory(categoryId: string, page: number = 1, limit: number = 20): Promise<Media[]> {
    const cacheKey = `category:${categoryId}:${page}:${limit}`;
    const cached = this.cacheManager.get<Media[]>(cacheKey);

    if (cached) {
      return cached;
    }

    // Placeholder implementation
    const results: Media[] = [];

    logger.info(`Fetching media for category: ${categoryId}, page: ${page}`);

    this.cacheManager.set(cacheKey, results, 600);
    return results;
  }

  getProviders(): string[] {
    return this.providerRegistry?.getProviders() || [];
  }

  isProviderEnabled(name: string): boolean {
    return this.providerRegistry?.isProviderEnabled(name) || false;
  }

  getProviderStatus(): Record<string, { enabled: boolean; type: string }> {
    return this.providerRegistry?.getProviderStatus() || {};
  }
}
