import { BaseProvider, SearchResult, MediaSource } from './base-provider';
import { logger } from '../../utils/logger';

interface TMDBMovie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

interface TMDBTVShow {
  id: number;
  name: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  first_air_date: string;
  vote_average: number;
  genre_ids: number[];
}

interface TMDBGenre {
  id: number;
  name: string;
}

export class TMDBProvider extends BaseProvider {
  private apiKey: string;
  private baseUrl: string = 'https://api.themoviedb.org/3';
  private imageBaseUrl: string = 'https://image.tmdb.org/t/p/w500';
  private genres: Map<number, string> = new Map();

  constructor(apiKey: string) {
    super('TMDB', 'metadata');
    this.apiKey = apiKey;
  }

  async initialize(): Promise<void> {
    try {
      await this.loadGenres();
      logger.info('TMDB provider initialized');
    } catch (error) {
      logger.error('Failed to initialize TMDB provider', error);
    }
  }

  private async loadGenres(): Promise<void> {
    try {
      // Load movie genres
      const movieGenres = await this.fetchWithTimeout(
        `${this.baseUrl}/genre/movie/list?api_key=${this.apiKey}&language=en-US`
      );

      // Load TV genres
      const tvGenres = await this.fetchWithTimeout(
        `${this.baseUrl}/genre/tv/list?api_key=${this.apiKey}&language=en-US`
      );

      const allGenres = [...(movieGenres.genres || []), ...(tvGenres.genres || [])];
      allGenres.forEach((genre: TMDBGenre) => {
        this.genres.set(genre.id, genre.name);
      });

      logger.info(`Loaded ${this.genres.size} genres from TMDB`);
    } catch (error) {
      logger.warn('Failed to load TMDB genres', error);
    }
  }

  async search(query: string, limit: number = 20): Promise<SearchResult[]> {
    return this.withRetry(async () => {
      const results: SearchResult[] = [];

      // Search movies
      const movieResults = await this.fetchWithTimeout(
        `${this.baseUrl}/search/movie?api_key=${this.apiKey}&query=${encodeURIComponent(query)}&language=en-US&page=1`
      );

      // Search TV shows
      const tvResults = await this.fetchWithTimeout(
        `${this.baseUrl}/search/tv?api_key=${this.apiKey}&query=${encodeURIComponent(query)}&language=en-US&page=1`
      );

      // Process movie results
      if (movieResults.results) {
        movieResults.results.slice(0, limit / 2).forEach((movie: TMDBMovie) => {
          if (movie.poster_path) {
            results.push(this.mapMovieToSearchResult(movie));
          }
        });
      }

      // Process TV results
      if (tvResults.results) {
        tvResults.results.slice(0, limit / 2).forEach((show: TMDBTVShow) => {
          if (show.poster_path) {
            results.push(this.mapTVToSearchResult(show));
          }
        });
      }

      return results.slice(0, limit);
    });
  }

  async getDetails(id: string): Promise<SearchResult | null> {
    return this.withRetry(async () => {
      const [provider, externalId] = id.split(':').slice(1);

      if (provider === 'movie') {
        const data = await this.fetchWithTimeout(
          `${this.baseUrl}/movie/${externalId}?api_key=${this.apiKey}&language=en-US`
        );
        return this.mapMovieToSearchResult(data);
      } else if (provider === 'tv') {
        const data = await this.fetchWithTimeout(
          `${this.baseUrl}/tv/${externalId}?api_key=${this.apiKey}&language=en-US`
        );
        return this.mapTVToSearchResult(data);
      }

      return null;
    });
  }

  async getSources(id: string): Promise<MediaSource[]> {
    // TMDB provider doesn't provide direct sources
    // It's used for metadata enrichment only
    return [];
  }

  private mapMovieToSearchResult(movie: TMDBMovie): SearchResult {
    const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 0;
    const genreNames = movie.genre_ids
      .map((id) => this.genres.get(id))
      .filter((name): name is string => !!name);

    return {
      id: this.generateId('movie', movie.id.toString()),
      title: movie.title,
      description: movie.overview,
      poster: movie.poster_path ? `${this.imageBaseUrl}${movie.poster_path}` : '',
      backdrop: movie.backdrop_path ? `${this.imageBaseUrl}${movie.backdrop_path}` : '',
      type: 'movie',
      year,
      rating: movie.vote_average,
      genres: genreNames,
      provider: this.name,
    };
  }

  private mapTVToSearchResult(show: TMDBTVShow): SearchResult {
    const year = show.first_air_date ? new Date(show.first_air_date).getFullYear() : 0;
    const genreNames = show.genre_ids
      .map((id) => this.genres.get(id))
      .filter((name): name is string => !!name);

    return {
      id: this.generateId('tv', show.id.toString()),
      title: show.name,
      description: show.overview,
      poster: show.poster_path ? `${this.imageBaseUrl}${show.poster_path}` : '',
      backdrop: show.backdrop_path ? `${this.imageBaseUrl}${show.backdrop_path}` : '',
      type: 'series',
      year,
      rating: show.vote_average,
      genres: genreNames,
      provider: this.name,
    };
  }
}
