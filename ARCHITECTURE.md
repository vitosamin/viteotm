# Lampac-Analog: System Architecture

## Project Overview

**Lampac-Analog** is a self-hosted media aggregation system inspired by the original Lampac project. It consists of two main components:

1. **Backend Server** — A Node.js/Express-based media aggregation server deployed via Docker
2. **Android TV Application** — A React Native/Expo application for browsing and playing media

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Android TV Application                   │
│                    (React Native / Expo)                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  - Home Screen (Browse Categories)                  │   │
│  │  - Search Screen                                    │   │
│  │  - Media Detail Screen                              │   │
│  │  - Playback Screen (Video Player)                   │   │
│  │  - Settings Screen                                  │   │
│  │  - Bookmarks / Favorites                            │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                  HTTP/REST API (JSON)
                            │
┌─────────────────────────────────────────────────────────────┐
│                      Backend Server                          │
│              (Node.js / Express / Docker)                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  API Routes:                                         │   │
│  │  - /api/categories                                  │   │
│  │  - /api/search                                      │   │
│  │  - /api/media/:id                                   │   │
│  │  - /api/sources/:id                                 │   │
│  │  - /api/proxy/stream                                │   │
│  │  - /api/bookmarks                                   │   │
│  │  - /api/config                                      │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Core Modules:                                       │   │
│  │  - Media Aggregation Engine                          │   │
│  │  - Source Providers (VOD, IPTV, Torrents, etc.)    │   │
│  │  - Cache Manager (Redis/In-Memory)                  │   │
│  │  - Stream Proxy & Transcoding                        │   │
│  │  - Database (SQLite / PostgreSQL)                   │   │
│  │  - Configuration Manager                            │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                   External Data Sources
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
    ┌───▼────┐         ┌───▼────┐         ┌───▼────┐
    │  TMDB  │         │ Torrent│         │  IPTV  │
    │  API   │         │ Sites  │         │Sources │
    └────────┘         └────────┘         └────────┘
```

## Backend Server Architecture

### Technology Stack

- **Runtime**: Node.js 22.x
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: SQLite (default) / PostgreSQL (optional)
- **Caching**: In-memory cache (Redis optional)
- **Deployment**: Docker + Docker Compose
- **Port**: 9116 (default, configurable)

### Core Modules

#### 1. Media Aggregation Engine (`/server/modules/aggregator.ts`)
- Orchestrates multiple source providers
- Merges and deduplicates results
- Implements caching strategy
- Handles rate limiting and retries

#### 2. Source Providers (`/server/modules/providers/`)
- **VOD Provider** — Aggregates VOD (Video on Demand) sources
- **IPTV Provider** — Handles IPTV playlists and M3U parsing
- **Torrent Provider** — Integrates torrent indexing (optional)
- **TMDB Provider** — Fetches metadata from The Movie Database
- **Custom Providers** — User-defined source plugins

#### 3. Stream Proxy (`/server/modules/proxy.ts`)
- Proxies media streams for CORS handling
- Optional transcoding via FFmpeg
- Bandwidth limiting
- Stream validation and health checks

#### 4. Database Layer (`/server/db/`)
- User bookmarks and favorites
- Watch history and timestamps
- Server configuration
- Cache metadata

#### 5. Configuration Manager (`/server/config/`)
- Hot-reload support for `init.conf`
- Environment variable overrides
- Provider enable/disable toggles
- API key management

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/categories` | GET | List media categories |
| `/api/search` | GET | Search across all providers |
| `/api/media/:id` | GET | Get media details and sources |
| `/api/sources/:id` | GET | Get playable stream URLs |
| `/api/proxy/stream` | GET | Proxy stream with optional transcoding |
| `/api/bookmarks` | GET/POST/DELETE | Manage user bookmarks |
| `/api/history` | GET/POST | Watch history tracking |
| `/api/config` | GET | Server configuration (public) |
| `/api/health` | GET | Health check endpoint |

## Android TV Application Architecture

### Technology Stack

- **Framework**: React Native + Expo SDK 54
- **Language**: TypeScript
- **State Management**: React Context + AsyncStorage
- **UI Framework**: NativeWind (Tailwind CSS)
- **Navigation**: Expo Router
- **HTTP Client**: Axios

### Screen Structure

#### 1. **Home Screen** (`app/(tabs)/index.tsx`)
- Featured media carousel
- Category grid
- Recently watched section
- Quick search bar

#### 2. **Search Screen** (`app/search/index.tsx`)
- Full-text search across all providers
- Search history
- Filter by category/type
- Pagination

#### 3. **Browse Screen** (`app/browse/[category].tsx`)
- Category-specific media listing
- Infinite scroll pagination
- Sort and filter options
- Grid/list view toggle

#### 4. **Media Detail Screen** (`app/media/[id].tsx`)
- Media poster, title, description
- Available sources (quality, provider)
- Episode list (for series)
- Related media recommendations
- Add to bookmarks button

#### 5. **Playback Screen** (`app/player/[id].tsx`)
- Full-screen video player
- Playback controls (play, pause, seek, volume)
- Quality selector
- Subtitle selector
- Picture-in-picture (optional)
- Resume playback from last position

#### 6. **Bookmarks Screen** (`app/bookmarks/index.tsx`)
- User's saved media
- Organized by type (movies, series)
- Quick remove from bookmarks
- Sort by date added or title

#### 7. **Settings Screen** (`app/settings/index.tsx`)
- Server connection configuration
- API key / authentication
- Playback preferences
- Cache management
- About and version info

### Data Flow

```
User Action (Tap, Search)
        │
        ▼
Screen Component
        │
        ▼
API Client (Axios)
        │
        ▼
Backend Server API
        │
        ▼
Response Data
        │
        ▼
AsyncStorage (Cache)
        │
        ▼
UI Render
```

## Deployment Strategy

### Docker Deployment

The backend server is containerized and deployed via Docker Compose:

```yaml
services:
  lampac-server:
    image: lampac-analog:latest
    ports:
      - "9116:9116"
    volumes:
      - ./config/init.conf:/app/config/init.conf
      - ./data:/app/data
      - ./cache:/app/cache
    environment:
      - NODE_ENV=production
      - LOG_LEVEL=info
    restart: unless-stopped
```

### Volume Mounts

| Host Path | Container Path | Purpose |
|-----------|-----------------|---------|
| `./config/init.conf` | `/app/config/init.conf` | Configuration file |
| `./data` | `/app/data` | Database and user data |
| `./cache` | `/app/cache` | Media cache |

## Configuration

### `init.conf` Structure

```json
{
  "listen": {
    "port": 9116,
    "host": "0.0.0.0"
  },
  "providers": {
    "vod": { "enabled": true },
    "iptv": { "enabled": true },
    "torrent": { "enabled": false },
    "tmdb": { "enabled": true, "apiKey": "YOUR_KEY" }
  },
  "cache": {
    "ttl": 3600,
    "maxSize": "1GB"
  },
  "transcoding": {
    "enabled": false,
    "maxConcurrent": 5
  },
  "security": {
    "requireAuth": false,
    "apiKey": null
  }
}
```

## Data Models

### Media Object

```typescript
interface Media {
  id: string;
  title: string;
  description: string;
  poster: string;
  backdrop: string;
  type: "movie" | "series" | "live";
  year: number;
  rating: number;
  genres: string[];
  sources: Source[];
  episodes?: Episode[];
}

interface Source {
  id: string;
  provider: string;
  title: string;
  url: string;
  quality: "SD" | "HD" | "FHD" | "4K";
  type: "direct" | "torrent" | "stream";
}

interface Episode {
  id: string;
  number: number;
  season: number;
  title: string;
  description: string;
  sources: Source[];
}
```

## Security Considerations

1. **API Authentication** — Optional API key protection
2. **HTTPS** — Recommended for production deployments
3. **CORS** — Configured for Android TV app domain
4. **Rate Limiting** — Per-IP request throttling
5. **Input Validation** — All API inputs validated
6. **Stream Proxying** — Prevents direct source exposure

## Performance Optimization

1. **Caching** — Multi-layer caching (in-memory, persistent)
2. **Pagination** — Limit results per request
3. **Lazy Loading** — Load media details on demand
4. **Image Optimization** — Resize and compress on server
5. **Connection Pooling** — Reuse HTTP connections

## Development Workflow

### Phase 1: Backend Server
1. Set up Express server with basic routing
2. Implement media aggregation engine
3. Create source providers (VOD, IPTV, TMDB)
4. Add caching and database layer
5. Create Docker configuration

### Phase 2: Android TV Application
1. Set up Expo project with navigation
2. Create screen components
3. Implement API client
4. Add media browsing and search
5. Implement video player

### Phase 3: Integration & Testing
1. Connect app to backend server
2. End-to-end testing
3. Performance optimization
4. Documentation and deployment guides

## Future Enhancements

- [ ] User authentication and multi-user support
- [ ] Torrent streaming integration
- [ ] Advanced transcoding options
- [ ] Subtitle management and sync
- [ ] Playlist creation and sharing
- [ ] Watch party / synchronized playback
- [ ] Mobile app (iOS/Android phone)
- [ ] Web UI for server management
- [ ] Advanced analytics and recommendations
