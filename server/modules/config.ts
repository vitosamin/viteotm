import fs from 'fs';
import path from 'path';
import { logger } from '../utils/logger';

export interface ListenConfig {
  port: number;
  host: string;
}

export interface ProvidersConfig {
  vod?: { enabled: boolean };
  iptv?: { enabled: boolean };
  torrent?: { enabled: boolean };
  tmdb?: { enabled: boolean; apiKey?: string };
  [key: string]: any;
}

export interface CacheConfig {
  ttl: number;
  maxSize: string;
}

export interface TranscodingConfig {
  enabled: boolean;
  maxConcurrent: number;
}

export interface SecurityConfig {
  requireAuth: boolean;
  apiKey?: string;
}

export interface LampacConfig {
  listen: ListenConfig;
  providers: ProvidersConfig;
  cache: CacheConfig;
  transcoding: TranscodingConfig;
  security: SecurityConfig;
  [key: string]: any;
}

export class ConfigManager {
  private config: LampacConfig;
  private configPath: string;
  private watchers: Set<(config: LampacConfig) => void> = new Set();

  constructor(configPath: string) {
    this.configPath = configPath;
    this.config = this.loadConfig();
    this.watchConfig();
  }

  private loadConfig(): LampacConfig {
    try {
      if (!fs.existsSync(this.configPath)) {
        logger.warn(`Config file not found at ${this.configPath}, using defaults`);
        return this.getDefaultConfig();
      }

      const content = fs.readFileSync(this.configPath, 'utf-8');
      const config = JSON.parse(content);
      logger.info('Configuration loaded from file');
      return this.mergeWithDefaults(config);
    } catch (error) {
      logger.error('Failed to load config', error);
      return this.getDefaultConfig();
    }
  }

  private getDefaultConfig(): LampacConfig {
    return {
      listen: {
        port: parseInt(process.env.PORT || '9116', 10),
        host: process.env.HOST || '0.0.0.0',
      },
      providers: {
        vod: { enabled: true },
        iptv: { enabled: true },
        torrent: { enabled: false },
        tmdb: { enabled: true, apiKey: process.env.TMDB_API_KEY },
      },
      cache: {
        ttl: 3600,
        maxSize: '1GB',
      },
      transcoding: {
        enabled: false,
        maxConcurrent: 5,
      },
      security: {
        requireAuth: false,
        apiKey: process.env.API_KEY,
      },
    };
  }

  private mergeWithDefaults(config: Partial<LampacConfig>): LampacConfig {
    const defaults = this.getDefaultConfig();
    return {
      listen: { ...defaults.listen, ...config.listen },
      providers: { ...defaults.providers, ...config.providers },
      cache: { ...defaults.cache, ...config.cache },
      transcoding: { ...defaults.transcoding, ...config.transcoding },
      security: { ...defaults.security, ...config.security },
      ...config,
    };
  }

  private watchConfig() {
    try {
      fs.watch(this.configPath, (eventType) => {
        if (eventType === 'change') {
          logger.info('Config file changed, reloading...');
          const newConfig = this.loadConfig();
          this.config = newConfig;
          this.notifyWatchers(newConfig);
        }
      });
    } catch (error) {
      logger.warn('Failed to watch config file', error);
    }
  }

  getConfig(): LampacConfig {
    return this.config;
  }

  getProvider(name: string): any {
    return this.config.providers[name];
  }

  isProviderEnabled(name: string): boolean {
    const provider = this.getProvider(name);
    return provider?.enabled === true;
  }

  subscribe(callback: (config: LampacConfig) => void) {
    this.watchers.add(callback);
    return () => this.watchers.delete(callback);
  }

  private notifyWatchers(config: LampacConfig) {
    this.watchers.forEach((callback) => {
      try {
        callback(config);
      } catch (error) {
        logger.error('Error in config watcher', error);
      }
    });
  }
}
