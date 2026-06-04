import { BaseProvider, SearchResult, MediaSource } from './base-provider';
import { logger } from '../../utils/logger';

interface VODSource {
  title: string;
  url: string;
  quality: string;
  provider: string;
}

interface VODMedia {
  id: string;
  title: string;
  year: number;
  poster: string;
  backdrop: string;
  description: string;
  rating: number;
  sources: VODSource[];
}

export class VODProvider extends BaseProvider {
  private vodSources: Map<string, string> = new Map([
    ['kinopoisk', 'https://www.kinopoisk.ru'],
    ['filmix', 'https://filmix.co'],
    ['kino-go', 'https://kino-go.com'],
    ['rezka', 'https://rezka.ag'],
  ]);

  constructor() {
    super('VOD', 'vod');
    this.timeout = 12000;
  }

  async search(query: string, limit: number = 20): Promise<SearchResult[]> {
    return this.withRetry(async () => {
      const results: SearchResult[] = [];

      // Search across multiple VOD sources
      for (const [source, baseUrl] of this.vodSources) {
        try {
          const sourceResults = await this.searchSource(source, query, limit);
          results.push(...sourceResults);
        } catch (error) {
          logger.warn(`VOD search failed for source "${source}"`, error);
        }
      }

      // Deduplicate and sort by rating
      const uniqueResults = this.deduplicateResults(results);
      return uniqueResults.slice(0, limit);
    });
  }

  async getDetails(id: string): Promise<SearchResult | null> {
    return this.withRetry(async () => {
      const [, source, externalId] = id.split(':');

      try {
        const media = await this.fetchMediaDetails(source, externalId);
        if (media) {
          return this.mapMediaToSearchResult(media);
        }
      } catch (error) {
        logger.warn(`Failed to fetch VOD details from "${source}"`, error);
      }

      return null;
    });
  }

  async getSources(id: string): Promise<MediaSource[]> {
    return this.withRetry(async () => {
      const [, source, externalId] = id.split(':');
      const sources: MediaSource[] = [];

      try {
        const media = await this.fetchMediaDetails(source, externalId);
        if (media && media.sources) {
          media.sources.forEach((vodSource, index) => {
            sources.push({
              id: this.generateId('source', `${source}_${externalId}_${index}`),
              provider: vodSource.provider,
              title: vodSource.title,
              url: vodSource.url,
              quality: (vodSource.quality as any) || 'HD',
              type: 'direct',
            });
          });
        }
      } catch (error) {
        logger.warn(`Failed to fetch VOD sources from "${source}"`, error);
      }

      return sources;
    });
  }

  private async searchSource(source: string, query: string, limit: number): Promise<SearchResult[]> {
    const results: SearchResult[] = [];

    try {
      switch (source) {
        case 'kinopoisk':
          return await this.searchKinopoisk(query, limit);
        case 'filmix':
          return await this.searchFilmix(query, limit);
        case 'kino-go':
          return await this.searchKinoGo(query, limit);
        case 'rezka':
          return await this.searchRezka(query, limit);
        default:
          return [];
      }
    } catch (error) {
      logger.warn(`Search failed for VOD source "${source}"`, error);
      return results;
    }
  }

  private async searchKinopoisk(query: string, limit: number): Promise<SearchResult[]> {
    // Mock implementation - in production, use Kinopoisk API or scraper
    return this.generateMockVODResults(query, limit, 'Kinopoisk');
  }

  private async searchFilmix(query: string, limit: number): Promise<SearchResult[]> {
    // Mock implementation - in production, use Filmix API or scraper
    return this.generateMockVODResults(query, limit, 'Filmix');
  }

  private async searchKinoGo(query: string, limit: number): Promise<SearchResult[]> {
    // Mock implementation - in production, use Kino-Go API or scraper
    return this.generateMockVODResults(query, limit, 'Kino-Go');
  }

  private async searchRezka(query: string, limit: number): Promise<SearchResult[]> {
    // Mock implementation - in production, use Rezka API or scraper
    return this.generateMockVODResults(query, limit, 'Rezka');
  }

  private generateMockVODResults(query: string, limit: number, source: string): SearchResult[] {
    const results: SearchResult[] = [];

    for (let i = 0; i < Math.min(limit, 5); i++) {
      const year = 2020 + i;
      results.push({
        id: this.generateId(source.toLowerCase(), `${query}_${i}`),
        title: `${query} ${i + 1}`,
        description: `A great movie from ${source}`,
        poster: `https://via.placeholder.com/300x450?text=${encodeURIComponent(query)}`,
        backdrop: `https://via.placeholder.com/1280x720?text=${encodeURIComponent(query)}`,
        type: i % 2 === 0 ? 'movie' : 'series',
        year,
        rating: 6 + Math.random() * 4,
        genres: ['Drama', 'Action', 'Thriller'],
        provider: this.name,
      });
    }

    return results;
  }

  private async fetchMediaDetails(source: string, externalId: string): Promise<VODMedia | null> {
    // Mock implementation
    return {
      id: externalId,
      title: `Media ${externalId}`,
      year: 2023,
      poster: `https://via.placeholder.com/300x450?text=Media`,
      backdrop: `https://via.placeholder.com/1280x720?text=Media`,
      description: 'A great movie',
      rating: 7.5,
      sources: [
        {
          title: 'HD Quality',
          url: `https://example.com/stream/${externalId}`,
          quality: 'HD',
          provider: source,
        },
        {
          title: 'FHD Quality',
          url: `https://example.com/stream/${externalId}?quality=fhd`,
          quality: 'FHD',
          provider: source,
        },
      ],
    };
  }

  private deduplicateResults(results: SearchResult[]): SearchResult[] {
    const seen = new Set<string>();
    const unique: SearchResult[] = [];

    results.forEach((result) => {
      const key = `${result.title}:${result.year}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(result);
      }
    });

    return unique.sort((a, b) => b.rating - a.rating);
  }

  private mapMediaToSearchResult(media: VODMedia): SearchResult {
    return {
      id: this.generateId('vod', media.id),
      title: media.title,
      description: media.description,
      poster: media.poster,
      backdrop: media.backdrop,
      type: 'movie',
      year: media.year,
      rating: media.rating,
      genres: [],
      provider: this.name,
    };
  }
}
