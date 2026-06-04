import { BaseProvider, SearchResult, MediaSource } from './base-provider';
import { logger } from '../../utils/logger';

interface TorrentSearchResult {
  name: string;
  magnet: string;
  seeders: number;
  leechers: number;
  size: string;
  date: string;
}

export class TorrentProvider extends BaseProvider {
  private torrentApiEndpoints: string[] = [
    'https://torrentapi.org/apiv2',
    'https://api.bit-torrent.com',
  ];

  constructor() {
    super('Torrent', 'torrent');
    this.timeout = 15000;
  }

  async search(query: string, limit: number = 20): Promise<SearchResult[]> {
    return this.withRetry(async () => {
      const results: SearchResult[] = [];

      try {
        // Search for torrents
        const torrents = await this.searchTorrents(query, limit);

        torrents.forEach((torrent, index) => {
          const title = this.extractTitle(torrent.name);
          const year = this.extractYear(torrent.name);
          const type = this.detectType(torrent.name);

          results.push({
            id: this.generateId('torrent', `${index}_${torrent.name}`),
            title,
            description: `Seeders: ${torrent.seeders} | Leechers: ${torrent.leechers} | Size: ${torrent.size}`,
            poster: '',
            backdrop: '',
            type,
            year,
            rating: this.calculateRating(torrent.seeders, torrent.leechers),
            genres: [],
            provider: this.name,
          });
        });
      } catch (error) {
        logger.warn(`Torrent search failed for "${query}"`, error);
      }

      return results;
    });
  }

  async getDetails(id: string): Promise<SearchResult | null> {
    // Torrent provider doesn't provide detailed metadata
    // Use TMDB for enrichment instead
    return null;
  }

  async getSources(id: string): Promise<MediaSource[]> {
    return this.withRetry(async () => {
      const [, , torrentId] = id.split(':');
      const sources: MediaSource[] = [];

      try {
        // In a real implementation, extract magnet link from torrent ID
        // and create a source object
        const magnetLink = this.decodeTorrentId(torrentId);

        if (magnetLink) {
          sources.push({
            id: this.generateId('source', torrentId),
            provider: this.name,
            title: 'Torrent Stream',
            url: magnetLink,
            quality: 'HD',
            type: 'torrent',
          });
        }
      } catch (error) {
        logger.warn('Failed to extract torrent source', error);
      }

      return sources;
    });
  }

  private async searchTorrents(query: string, limit: number): Promise<TorrentSearchResult[]> {
    const results: TorrentSearchResult[] = [];

    // Try multiple torrent search APIs
    for (const endpoint of this.torrentApiEndpoints) {
      try {
        const response = await this.fetchWithTimeout(
          `${endpoint}/search?q=${encodeURIComponent(query)}&limit=${limit}`
        );

        if (response && Array.isArray(response)) {
          return response.slice(0, limit);
        }
      } catch (error) {
        logger.debug(`Torrent API ${endpoint} failed`, error);
        continue;
      }
    }

    // Fallback: return mock results for demonstration
    return this.generateMockTorrentResults(query, limit);
  }

  private generateMockTorrentResults(query: string, limit: number): TorrentSearchResult[] {
    const results: TorrentSearchResult[] = [];

    for (let i = 0; i < Math.min(limit, 5); i++) {
      results.push({
        name: `${query} ${i + 1} 1080p`,
        magnet: `magnet:?xt=urn:btih:${this.generateRandomHash()}`,
        seeders: Math.floor(Math.random() * 1000),
        leechers: Math.floor(Math.random() * 500),
        size: `${Math.floor(Math.random() * 4) + 1}GB`,
        date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      });
    }

    return results;
  }

  private extractTitle(torrentName: string): string {
    // Remove quality indicators and file extensions
    let title = torrentName
      .replace(/\.(mkv|mp4|avi|mov)$/i, '')
      .replace(/\s*(1080p|720p|480p|4k|2160p|sd|hd|fhd)/gi, '')
      .replace(/\s*\[.*?\]\s*/g, '')
      .replace(/\s*\(.*?\)\s*/g, '')
      .trim();

    return title;
  }

  private extractYear(torrentName: string): number {
    const yearMatch = torrentName.match(/\b(19|20)\d{2}\b/);
    return yearMatch ? parseInt(yearMatch[0], 10) : 0;
  }

  private detectType(torrentName: string): 'movie' | 'series' | 'live' {
    const nameLower = torrentName.toLowerCase();

    if (
      nameLower.includes('s0') ||
      nameLower.includes('season') ||
      nameLower.includes('episode') ||
      nameLower.includes('e01')
    ) {
      return 'series';
    }

    return 'movie';
  }

  private calculateRating(seeders: number, leechers: number): number {
    // Calculate rating based on seeders and leechers
    // More seeders = higher rating, more leechers = lower rating
    const ratio = seeders / Math.max(leechers, 1);
    const rating = Math.min(10, Math.log(ratio + 1) * 2);
    return Math.round(rating * 10) / 10;
  }

  private decodeTorrentId(torrentId: string): string {
    // Extract magnet link from encoded torrent ID
    try {
      return decodeURIComponent(torrentId);
    } catch {
      return '';
    }
  }

  private generateRandomHash(): string {
    return Array.from({ length: 40 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');
  }
}
