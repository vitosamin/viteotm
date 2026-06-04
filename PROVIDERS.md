# Media Provider Integration Guide

## Overview

Lampac-Analog uses a modular provider system to aggregate media from multiple sources. This document describes the available providers and how to configure them.

## Provider Architecture

### Base Provider Class

All providers extend `BaseProvider` which provides:
- Unified search interface
- Retry logic with exponential backoff
- Timeout handling
- Quality detection
- URL sanitization
- Caching support

### Provider Types

| Type | Purpose | Examples |
|------|---------|----------|
| `vod` | Video on Demand sources | Kinopoisk, Filmix, Kino-Go |
| `torrent` | Torrent search and metadata | 1337x, RARBG, Torrent sites |
| `metadata` | Metadata enrichment | TMDB, IMDb |
| `live` | Live TV streams | IPTV playlists, Live channels |

## Configured Providers

### 1. TMDB Provider

**Purpose**: Movie and TV series metadata enrichment

**Features**:
- Search movies and TV shows
- Fetch detailed information (cast, genres, ratings)
- Download poster and backdrop images
- Multi-language support

**Configuration**:
```json
{
  "providers": {
    "tmdb": {
      "enabled": true,
      "apiKey": "YOUR_TMDB_API_KEY"
    }
  }
}
```

**Getting an API Key**:
1. Visit [TMDB API](https://www.themoviedb.org/settings/api)
2. Create an account and request an API key
3. Add to `init.conf.json`

**API Endpoints**:
- Search movies: `/search/movie`
- Search TV shows: `/search/tv`
- Get movie details: `/movie/{id}`
- Get TV details: `/tv/{id}`

### 2. Torrent Provider

**Purpose**: Torrent search and metadata extraction

**Features**:
- Search torrent sites
- Extract magnet links
- Calculate health scores (seeders/leechers)
- Quality detection from torrent names
- Type detection (movie vs series)

**Configuration**:
```json
{
  "providers": {
    "torrent": {
      "enabled": true
    }
  }
}
```

**Supported Torrent APIs**:
- 1337x API
- RARBG API
- Custom torrent indexers

**Quality Detection**:
- `4K` — 2160p or 4K
- `FHD` — 1080p or Full HD
- `HD` — 720p or HD
- `SD` — Standard Definition

**Health Score Calculation**:
```
rating = log(seeders / max(leechers, 1) + 1) * 2
```

### 3. VOD Provider

**Purpose**: Video on Demand aggregation from Russian and international sources

**Features**:
- Multi-source aggregation
- Deduplication by title and year
- Quality detection
- Provider identification

**Configuration**:
```json
{
  "providers": {
    "vod": {
      "enabled": true
    }
  }
}
```

**Supported Sources**:
- **Kinopoisk** — Russian film database
- **Filmix** — Russian VOD platform
- **Kino-Go** — Russian streaming service
- **Rezka** — Russian streaming service

**Data Extraction**:
- Movie titles and descriptions
- Release years
- Ratings and reviews
- Available quality levels
- Direct stream URLs

## Creating Custom Providers

### Step 1: Create Provider Class

```typescript
import { BaseProvider, SearchResult, MediaSource } from './base-provider';

export class CustomProvider extends BaseProvider {
  constructor() {
    super('CustomProvider', 'vod');
  }

  async search(query: string, limit: number = 20): Promise<SearchResult[]> {
    // Implement search logic
    return [];
  }

  async getDetails(id: string): Promise<SearchResult | null> {
    // Implement details fetching
    return null;
  }

  async getSources(id: string): Promise<MediaSource[]> {
    // Implement source extraction
    return [];
  }
}
```

### Step 2: Register Provider

Edit `server/modules/providers/provider-registry.ts`:

```typescript
// In initialize() method
if (this.config.custom?.enabled) {
  const customProvider = new CustomProvider();
  this.providers.set('custom', customProvider);
  logger.info('Custom provider registered');
}
```

### Step 3: Add Configuration

Update `init.conf.json`:

```json
{
  "providers": {
    "custom": {
      "enabled": true,
      "apiKey": "optional_api_key"
    }
  }
}
```

## Provider Status Endpoint

Check which providers are enabled:

```bash
curl http://localhost:9118/api/providers
```

Response:
```json
{
  "providers": ["tmdb", "torrent", "vod"],
  "status": {
    "tmdb": {
      "enabled": true,
      "type": "metadata"
    },
    "torrent": {
      "enabled": true,
      "type": "torrent"
    },
    "vod": {
      "enabled": true,
      "type": "vod"
    }
  }
}
```

## Search Results Aggregation

When searching, results from all enabled providers are combined:

1. **Parallel Search** — All providers searched simultaneously
2. **Deduplication** — Results with same title and year merged
3. **Ranking** — Results sorted by rating (highest first)
4. **Limiting** — Top N results returned

### Example Search Flow

```
User Query: "The Matrix"
    ↓
┌─────────────────────────────────────┐
│ Provider 1: TMDB                    │
│ Result: The Matrix (1999, 8.7)      │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Provider 2: Torrent                 │
│ Result: The Matrix 1080p (8.2)      │
└─────────────────────────────────────┘
    ↓
┌─────────────────────────────────────┐
│ Provider 3: VOD                      │
│ Result: The Matrix (7.9)            │
└─────────────────────────────────────┘
    ↓
Deduplication & Ranking
    ↓
Final Result: The Matrix (1999, 8.7)
  - TMDB metadata
  - Torrent sources
  - VOD sources
```

## Error Handling

Providers implement robust error handling:

- **Retry Logic** — Automatic retries with exponential backoff
- **Timeout** — Configurable per-provider timeouts
- **Fallback** — Continue with other providers on failure
- **Logging** — Detailed error logs for debugging

### Retry Configuration

```typescript
// In BaseProvider
protected retries: number = 3;
protected timeout: number = 10000;
```

## Performance Optimization

### Caching

Results are cached at multiple levels:

1. **In-Memory Cache** — Fast access for recent searches
2. **TTL** — Configurable time-to-live (default 600s for search)
3. **Deduplication** — Prevent duplicate API calls

### Rate Limiting

Implement rate limiting per provider:

```typescript
// Example: 10 requests per minute per provider
const rateLimiter = new RateLimiter(10, 60000);
await rateLimiter.checkLimit(providerName);
```

### Parallel Requests

All providers searched in parallel using `Promise.all()`:

```typescript
const searchPromises = providers.map(p => p.search(query));
const results = await Promise.all(searchPromises);
```

## Testing Providers

### Manual Testing

```bash
# Search across all providers
curl "http://localhost:9118/api/search?q=The%20Matrix&limit=10"

# Check provider status
curl http://localhost:9118/api/providers

# Get media details
curl http://localhost:9118/api/media/tmdb:movie:603
```

### Unit Tests

```typescript
import { TMDBProvider } from './tmdb-provider';

describe('TMDBProvider', () => {
  let provider: TMDBProvider;

  beforeEach(() => {
    provider = new TMDBProvider('test-api-key');
  });

  test('should search movies', async () => {
    const results = await provider.search('The Matrix', 5);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].title).toContain('Matrix');
  });
});
```

## Troubleshooting

### Provider Not Returning Results

1. Check provider is enabled in `init.conf.json`
2. Verify API keys are correct
3. Check network connectivity
4. Review server logs: `docker-compose logs lampac-server`

### Slow Search Results

1. Reduce number of enabled providers
2. Increase cache TTL
3. Optimize provider queries
4. Check provider API response times

### Duplicate Results

1. Verify deduplication logic
2. Check title normalization
3. Review year extraction

## Provider Comparison

| Provider | Coverage | Speed | Accuracy | Cost |
|----------|----------|-------|----------|------|
| TMDB | Excellent | Fast | Very High | Free |
| Torrent | Very Good | Medium | Good | Free |
| VOD | Good | Medium | Medium | Free |
| Custom | Varies | Varies | Varies | Varies |

## Future Providers

Planned provider integrations:

- [ ] IMDb integration
- [ ] IPTV playlist aggregation
- [ ] Anime-specific sources
- [ ] Documentary aggregation
- [ ] Live TV guide
- [ ] Podcast aggregation

## Contributing

To contribute a new provider:

1. Fork the repository
2. Create provider class extending `BaseProvider`
3. Implement search, getDetails, getSources methods
4. Add unit tests
5. Update documentation
6. Submit pull request

## License

Provider integrations are part of Lampac-Analog and follow the same MIT License.
