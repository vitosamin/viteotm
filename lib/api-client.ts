import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

export interface Bookmark {
  id: string;
  mediaId: string;
  title: string;
  poster: string;
  addedAt: number;
}

export interface HistoryEntry {
  id: string;
  mediaId: string;
  title: string;
  timestamp: number;
  position: number;
  duration: number;
}

const STORAGE_KEY_SERVER_URL = 'lampac_server_url';
const DEFAULT_SERVER_URL = 'http://localhost:9116';

export class LampacApiClient {
  private client: AxiosInstance;
  private serverUrl: string = DEFAULT_SERVER_URL;

  constructor() {
    this.client = axios.create({
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.initializeServerUrl();
  }

  private async initializeServerUrl() {
    try {
      const url = await AsyncStorage.getItem(STORAGE_KEY_SERVER_URL);
      if (url) {
        this.serverUrl = url;
        this.client.defaults.baseURL = url;
      }
    } catch (error) {
      console.error('Error loading server URL:', error);
    }
  }

  async setServerUrl(url: string): Promise<void> {
    try {
      // Validate server connection
      await this.client.get(`${url}/api/health`);
      
      this.serverUrl = url;
      this.client.defaults.baseURL = url;
      await AsyncStorage.setItem(STORAGE_KEY_SERVER_URL, url);
    } catch (error) {
      throw new Error('Failed to connect to server');
    }
  }

  getServerUrl(): string {
    return this.serverUrl;
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    try {
      const response = await this.client.get<Category[]>('/api/categories');
      return response.data;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }

  // Search
  async search(query: string, limit: number = 20): Promise<Media[]> {
    try {
      const response = await this.client.get<Media[]>('/api/search', {
        params: { q: query, limit },
      });
      return response.data;
    } catch (error) {
      console.error('Error searching:', error);
      return [];
    }
  }

  // Media
  async getMediaById(id: string): Promise<Media | null> {
    try {
      const response = await this.client.get<Media>(`/api/media/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching media:', error);
      return null;
    }
  }

  async getMediaByCategory(categoryId: string, page: number = 1, limit: number = 20): Promise<Media[]> {
    try {
      const response = await this.client.get<Media[]>(`/api/category/${categoryId}`, {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching media by category:', error);
      return [];
    }
  }

  // Sources
  async getMediaSources(id: string): Promise<Source[]> {
    try {
      const response = await this.client.get<Source[]>(`/api/sources/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching sources:', error);
      return [];
    }
  }

  // Bookmarks
  async getBookmarks(): Promise<Bookmark[]> {
    try {
      const response = await this.client.get<Bookmark[]>('/api/bookmarks');
      return response.data;
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
      return [];
    }
  }

  async addBookmark(bookmark: Omit<Bookmark, 'addedAt'>): Promise<void> {
    try {
      await this.client.post('/api/bookmarks', bookmark);
    } catch (error) {
      console.error('Error adding bookmark:', error);
      throw error;
    }
  }

  async removeBookmark(id: string): Promise<void> {
    try {
      await this.client.delete(`/api/bookmarks/${id}`);
    } catch (error) {
      console.error('Error removing bookmark:', error);
      throw error;
    }
  }

  // History
  async getHistory(): Promise<HistoryEntry[]> {
    try {
      const response = await this.client.get<HistoryEntry[]>('/api/history');
      return response.data;
    } catch (error) {
      console.error('Error fetching history:', error);
      return [];
    }
  }

  async addHistoryEntry(entry: Omit<HistoryEntry, 'timestamp'>): Promise<void> {
    try {
      await this.client.post('/api/history', entry);
    } catch (error) {
      console.error('Error adding history entry:', error);
      throw error;
    }
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.client.get('/api/health');
      return response.status === 200;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }
}

export const apiClient = new LampacApiClient();
