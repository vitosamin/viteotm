import { logger } from '../../utils/logger';

export interface SearchResult {
  id: string;
  title: string;
  description: string;
  poster: string;
  backdrop: string;
  type: 'movie' | 'series' | 'live';
  year: number;
  rating: number;
  genres: string[];
  provider: string;
}

export interface MediaSource {
  id: string;
  provider: string;
  title: string;
  url: string;
  quality: 'SD' | 'HD' | 'FHD' | '4K';
  type: 'direct' | 'torrent' | 'stream';
  seeders?: number;
  leechers?: number;
}

export abstract class BaseProvider {
  protected name: string;
  protected type: 'vod' | 'torrent' | 'metadata' | 'live';
  protected timeout: number = 10000;
  protected retries: number = 3;

  constructor(name: string, type: 'vod' | 'torrent' | 'metadata' | 'live') {
    this.name = name;
    this.type = type;
  }

  getName(): string {
    return this.name;
  }

  getType(): string {
    return this.type;
  }

  abstract search(query: string, limit?: number): Promise<SearchResult[]>;

  abstract getDetails(id: string): Promise<SearchResult | null>;

  abstract getSources(id: string): Promise<MediaSource[]>;

  protected async withRetry<T>(
    fn: () => Promise<T>,
    retries: number = this.retries
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let i = 0; i < retries; i++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;
        logger.warn(`Provider ${this.name} attempt ${i + 1} failed: ${lastError.message}`);
        
        if (i < retries - 1) {
          // Exponential backoff
          await new Promise((resolve) => setTimeout(resolve, Math.pow(2, i) * 1000));
        }
      }
    }

    throw lastError || new Error(`Provider ${this.name} failed after ${retries} retries`);
  }

  protected async fetchWithTimeout(url: string, options: any = {}): Promise<any> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } finally {
      clearTimeout(timeout);
    }
  }

  protected generateId(source: string, externalId: string): string {
    return `${this.name}:${source}:${externalId}`;
  }

  protected extractQuality(title: string): 'SD' | 'HD' | 'FHD' | '4K' {
    const titleLower = title.toLowerCase();

    if (titleLower.includes('4k') || titleLower.includes('2160p')) {
      return '4K';
    }
    if (titleLower.includes('1080p') || titleLower.includes('fhd')) {
      return 'FHD';
    }
    if (titleLower.includes('720p') || titleLower.includes('hd')) {
      return 'HD';
    }

    return 'SD';
  }

  protected sanitizeTitle(title: string): string {
    return title
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  protected sanitizeUrl(url: string): string {
    try {
      return new URL(url).toString();
    } catch {
      return url;
    }
  }
}
