import sqlite3 from 'sqlite3';
import { logger } from '../utils/logger';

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

export class Database {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor(dbPath: string) {
    this.dbPath = dbPath;
  }

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err: any) => {
        if (err) {
          logger.error('Failed to open database', err);
          reject(err);
        } else {
          logger.info(`Database opened at ${this.dbPath}`);
          this.createTables()
            .then(() => resolve())
            .catch(reject);
        }
      });
    });
  }

  private async createTables(): Promise<void> {
    const tables = [
      `
        CREATE TABLE IF NOT EXISTS bookmarks (
          id TEXT PRIMARY KEY,
          mediaId TEXT NOT NULL,
          title TEXT NOT NULL,
          poster TEXT,
          addedAt INTEGER NOT NULL
        )
      `,
      `
        CREATE TABLE IF NOT EXISTS history (
          id TEXT PRIMARY KEY,
          mediaId TEXT NOT NULL,
          title TEXT NOT NULL,
          timestamp INTEGER NOT NULL,
          position INTEGER NOT NULL,
          duration INTEGER NOT NULL
        )
      `,
      `
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
      `,
    ];

    for (const sql of tables) {
      await this.run(sql);
    }

    logger.info('Database tables created');
  }

  private run(sql: string, params: any[] = []): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.run(sql, params, (err: any) => {
        if (err) {
          logger.error(`Database error: ${sql}`, err);
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  private get<T>(sql: string, params: any[] = []): Promise<T | undefined> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.get(sql, params, (err: any, row: any) => {
        if (err) {
          logger.error(`Database error: ${sql}`, err);
          reject(err);
        } else {
          resolve(row as T | undefined);
        }
      });
    });
  }

  private all<T>(sql: string, params: any[] = []): Promise<T[]> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      this.db.all(sql, params, (err: any, rows: any) => {
        if (err) {
          logger.error(`Database error: ${sql}`, err);
          reject(err);
        } else {
          resolve((rows || []) as T[]);
        }
      });
    });
  }

  // Bookmark operations
  async addBookmark(bookmark: Bookmark): Promise<void> {
    await this.run(
      'INSERT OR REPLACE INTO bookmarks (id, mediaId, title, poster, addedAt) VALUES (?, ?, ?, ?, ?)',
      [bookmark.id, bookmark.mediaId, bookmark.title, bookmark.poster, bookmark.addedAt]
    );
  }

  async getBookmarks(): Promise<Bookmark[]> {
    return this.all<Bookmark>(
      'SELECT * FROM bookmarks ORDER BY addedAt DESC'
    );
  }

  async removeBookmark(id: string): Promise<void> {
    await this.run('DELETE FROM bookmarks WHERE id = ?', [id]);
  }

  async isBookmarked(mediaId: string): Promise<boolean> {
    const result = await this.get<{ count: number }>(
      'SELECT COUNT(*) as count FROM bookmarks WHERE mediaId = ?',
      [mediaId]
    );
    return (result?.count || 0) > 0;
  }

  // History operations
  async addHistoryEntry(entry: HistoryEntry): Promise<void> {
    await this.run(
      'INSERT OR REPLACE INTO history (id, mediaId, title, timestamp, position, duration) VALUES (?, ?, ?, ?, ?, ?)',
      [entry.id, entry.mediaId, entry.title, entry.timestamp, entry.position, entry.duration]
    );
  }

  async getHistory(): Promise<HistoryEntry[]> {
    return this.all<HistoryEntry>(
      'SELECT * FROM history ORDER BY timestamp DESC LIMIT 100'
    );
  }

  async getHistoryEntry(mediaId: string): Promise<HistoryEntry | undefined> {
    return this.get<HistoryEntry>(
      'SELECT * FROM history WHERE mediaId = ? ORDER BY timestamp DESC LIMIT 1',
      [mediaId]
    );
  }

  async clearHistory(): Promise<void> {
    await this.run('DELETE FROM history');
  }

  // Settings operations
  async setSetting(key: string, value: string): Promise<void> {
    await this.run(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      [key, value]
    );
  }

  async getSetting(key: string): Promise<string | undefined> {
    const result = await this.get<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      [key]
    );
    return result?.value;
  }

  async close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.db) {
        resolve();
        return;
      }

      this.db.close((err: any) => {
        if (err) {
          logger.error('Failed to close database', err);
          reject(err);
        } else {
          logger.info('Database closed');
          resolve();
        }
      });
    });
  }
}
