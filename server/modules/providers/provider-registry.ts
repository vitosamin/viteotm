import { BaseProvider, SearchResult, MediaSource } from './base-provider';
import { TMDBProvider } from './tmdb-provider';
import { TorrentProvider } from './torrent-provider';
import { VODProvider } from './vod-provider';
import { logger } from '../../utils/logger';

export interface ProviderConfig {
  tmdb?: {
    enabled: boolean;
    apiKey?: string;
  };
  torrent?: {
    enabled: boolean;
  };
  vod?: {
    enabled: boolean;
  };
}

export class ProviderRegistry {
  private providers: Map<string, BaseProvider> = new Map();
  private config: ProviderConfig;

  constructor(config: ProviderConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    logger.info('Initializing provider registry');

    // Initialize TMDB provider
    if (this.config.tmdb?.enabled && this.config.tmdb?.apiKey) {
      const tmdbProvider = new TMDBProvider(this.config.tmdb.apiKey);
      await tmdbProvider.initialize();
      this.providers.set('tmdb', tmdbProvider);
      logger.info('TMDB provider registered');
    }

    // Initialize Torrent provider
    if (this.config.torrent?.enabled) {
      const torrentProvider = new TorrentProvider();
      this.providers.set('torrent', torrentProvider);
      logger.info('Torrent provider registered');
    }

    // Initialize VOD provider
    if (this.config.vod?.enabled) {
      const vodProvider = new VODProvider();
      this.providers.set('vod', vodProvider);
      logger.info('VOD provider registered');
    }

    logger.info(`Provider registry initialized with ${this.providers.size} providers`);
  }

  async search(query: string, limit: number = 20): Promise<SearchResult[]> {
    const results: SearchResult[] = [];
    const errors: Array<{ provider: string; error: string }> = [];

    // Search all providers in parallel
    const searchPromises = Array.from(this.providers.values()).map(async (provider) => {
      try {
        const providerResults = await provider.search(query, limit);
        return providerResults;
      } catch (error) {
        errors.push({
          provider: provider.getName(),
          error: (error as Error).message,
        });
        return [];
      }
    });

    const allResults = await Promise.all(searchPromises);

    // Combine and deduplicate results
    allResults.forEach((providerResults) => {
      results.push(...providerResults);
    });

    if (errors.length > 0) {
      logger.warn(`Search errors from providers:`, errors);
    }

    // Deduplicate by title and year
    return this.deduplicateResults(results).slice(0, limit);
  }

  async getDetails(id: string): Promise<SearchResult | null> {
    const [providerName] = id.split(':');
    const provider = this.providers.get(providerName.toLowerCase());

    if (!provider) {
      logger.warn(`Provider not found: ${providerName}`);
      return null;
    }

    try {
      return await provider.getDetails(id);
    } catch (error) {
      logger.error(`Error getting details from ${providerName}`, error);
      return null;
    }
  }

  async getSources(id: string): Promise<MediaSource[]> {
    const [providerName] = id.split(':');
    const provider = this.providers.get(providerName.toLowerCase());

    if (!provider) {
      logger.warn(`Provider not found: ${providerName}`);
      return [];
    }

    try {
      return await provider.getSources(id);
    } catch (error) {
      logger.error(`Error getting sources from ${providerName}`, error);
      return [];
    }
  }

  async enrichMetadata(result: SearchResult): Promise<SearchResult> {
    // If TMDB provider is available, enrich with metadata
    const tmdbProvider = this.providers.get('tmdb');

    if (tmdbProvider) {
      try {
        // Search TMDB for additional metadata
        const tmdbResults = await tmdbProvider.search(result.title, 1);

        if (tmdbResults.length > 0) {
          const tmdbResult = tmdbResults[0];

          // Merge metadata
          return {
            ...result,
            backdrop: result.backdrop || tmdbResult.backdrop,
            rating: Math.max(result.rating, tmdbResult.rating),
            genres: [...new Set([...result.genres, ...tmdbResult.genres])],
          };
        }
      } catch (error) {
        logger.debug(`Failed to enrich metadata from TMDB`, error);
      }
    }

    return result;
  }

  getProviders(): string[] {
    return Array.from(this.providers.keys());
  }

  isProviderEnabled(name: string): boolean {
    return this.providers.has(name.toLowerCase());
  }

  getProviderStatus(): Record<string, { enabled: boolean; type: string }> {
    const status: Record<string, { enabled: boolean; type: string }> = {};

    this.providers.forEach((provider, name) => {
      status[name] = {
        enabled: true,
        type: provider.getType(),
      };
    });

    return status;
  }

  private deduplicateResults(results: SearchResult[]): SearchResult[] {
    const seen = new Map<string, SearchResult>();

    results.forEach((result) => {
      const key = `${result.title}:${result.year}`;

      if (seen.has(key)) {
        const existing = seen.get(key)!;
        // Keep the result with higher rating
        if (result.rating > existing.rating) {
          seen.set(key, result);
        }
      } else {
        seen.set(key, result);
      }
    });

    return Array.from(seen.values()).sort((a, b) => b.rating - a.rating);
  }
}
