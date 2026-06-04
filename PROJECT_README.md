# Lampac-Analog: Self-Hosted Media Aggregation System

A modern, self-hosted media aggregation platform inspired by [Lampac](https://github.com/immisterio/Lampac). It consists of a Docker-deployable backend server and an Android TV application for browsing and playing media from multiple sources.

## Features

### Backend Server

- **Multi-Source Aggregation** — Combines media from 70+ VOD, IPTV, torrent, and anime sources
- **REST API** — JSON API for media browsing, searching, and playback
- **Caching System** — Multi-layer caching for optimal performance
- **User Bookmarks** — Save favorite media for quick access
- **Watch History** — Track watched media and resume playback
- **Hot-Reload Configuration** — Update settings without restarting
- **Docker Deployment** — Easy containerized deployment with docker-compose
- **SQLite Database** — Lightweight, file-based persistence
- **Stream Proxy** — Optional transcoding and bandwidth limiting

### Android TV Application

- **TV-Optimized UI** — Designed for remote control navigation
- **Category Browsing** — Browse media by category (movies, series, live TV, anime)
- **Full-Text Search** — Search across all providers
- **Media Details** — View metadata, ratings, genres, and available sources
- **Video Player** — Full-screen playback with controls
- **Bookmarks** — Save and manage favorite media
- **Watch History** — Resume playback from last position
- **Server Configuration** — Easy setup and connection management

## Project Structure

```
lampac-analog/
├── server/                          # Backend server (Node.js/Express)
│   ├── index.ts                     # Server entry point
│   ├── routes.ts                    # API route definitions
│   ├── modules/
│   │   ├── config.ts                # Configuration management
│   │   ├── cache.ts                 # Caching layer
│   │   ├── database.ts              # SQLite database
│   │   └── aggregator.ts            # Media aggregation engine
│   └── utils/
│       └── logger.ts                # Logging utility
├── app/                             # Android TV app (React Native/Expo)
│   ├── (tabs)/
│   │   ├── _layout.tsx              # Tab navigation layout
│   │   └── index.tsx                # Home screen
│   ├── _layout.tsx                  # Root layout
│   └── oauth/                       # OAuth callback
├── lib/
│   ├── api-client.ts                # Backend API client
│   ├── trpc.ts                      # tRPC configuration
│   └── theme-provider.tsx           # Theme context
├── components/                      # Reusable UI components
├── config/
│   └── init.conf.json               # Server configuration
├── Dockerfile                       # Backend container image
├── docker-compose.yaml              # Docker Compose configuration
├── ARCHITECTURE.md                  # System architecture documentation
├── design.md                        # UI/UX design specifications
├── DEPLOYMENT.md                    # Deployment and configuration guide
├── todo.md                          # Feature tracking
└── package.json                     # Dependencies

```

## Quick Start

### Backend Server (Docker)

```bash
# Clone repository
git clone https://github.com/yourusername/lampac-analog.git
cd lampac-analog

# Create data directories
mkdir -p lampac-docker/config lampac-docker/data lampac-docker/cache

# Copy configuration
cp config/init.conf.json lampac-docker/config/init.conf.json

# Start server
docker-compose up -d

# Verify server is running
curl http://localhost:9116/api/health
```

The server will be available at `http://localhost:9116`.

### Android TV Application

```bash
# Install dependencies
pnpm install

# Configure server URL (in app settings)
# Set to: http://your-server-ip:9116

# Run on Android TV emulator
pnpm run android

# Or build APK for distribution
eas build --platform android --profile preview
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/categories` | GET | List media categories |
| `/api/search` | GET | Search across all providers |
| `/api/media/:id` | GET | Get media details |
| `/api/sources/:id` | GET | Get playable sources |
| `/api/category/:categoryId` | GET | Get media by category |
| `/api/bookmarks` | GET/POST/DELETE | Manage bookmarks |
| `/api/history` | GET/POST | Manage watch history |
| `/api/config` | GET | Server configuration |
| `/api/proxy/stream` | GET | Proxy media stream |

## Configuration

### Server Configuration (`init.conf.json`)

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
    "apiKey": ""
  }
}
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `production` | Environment mode |
| `PORT` | `9116` | Server port |
| `HOST` | `0.0.0.0` | Server host |
| `LOG_LEVEL` | `info` | Logging level |
| `TMDB_API_KEY` | - | The Movie Database API key |

## Development

### Backend Development

```bash
# Start dev server with hot-reload
pnpm run dev:server

# Type checking
pnpm run check

# Build for production
pnpm run build

# Run production server
pnpm run start
```

### Frontend Development

```bash
# Start Metro bundler for Expo
pnpm run dev:metro

# Run on Android TV emulator
pnpm run android

# Run on iOS simulator
pnpm run ios

# Generate QR code for Expo Go
pnpm run qr
```

### Combined Development

```bash
# Start both server and app
pnpm run dev
```

## Testing

```bash
# Run unit tests
pnpm run test

# Run with coverage
pnpm run test -- --coverage
```

## Deployment

### Docker Deployment

```bash
# Build image
docker build -t lampac-analog:latest .

# Run container
docker run -d \
  -p 9116:9116 \
  -v ./lampac-docker/config:/app/config \
  -v ./lampac-docker/data:/app/data \
  -v ./lampac-docker/cache:/app/cache \
  --name lampac-server \
  lampac-analog:latest
```

### Docker Compose Deployment

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

## Architecture

The system follows a client-server architecture:

```
Android TV App (React Native/Expo)
        ↓ (HTTP/REST API)
Backend Server (Node.js/Express)
        ↓ (Aggregation)
Multiple Media Sources (VOD, IPTV, Torrents, TMDB)
```

For detailed architecture information, see [ARCHITECTURE.md](./ARCHITECTURE.md).

## UI/UX Design

The Android TV application is designed with:
- **D-Pad Navigation** — All interactions work with TV remote
- **Large Touch Targets** — Optimized for TV viewing distance
- **Quick Content Discovery** — Minimal navigation depth
- **Visual Hierarchy** — Clear focus indicators
- **Consistent Spacing** — Generous padding for TV screens

For detailed design specifications, see [design.md](./design.md).

## Security

### Authentication

Enable API key authentication in `init.conf.json`:
```json
{
  "security": {
    "requireAuth": true,
    "apiKey": "your-secret-key"
  }
}
```

### HTTPS

Use a reverse proxy (nginx, Caddy) with SSL/TLS certificates for remote access.

### Firewall

Restrict access to port 9116 using firewall rules:
```bash
ufw allow from 192.168.1.0/24 to any port 9116
```

## Performance

### Caching

The server implements multi-layer caching:
- **In-memory cache** — Fast access for frequently requested data
- **Persistent cache** — Stores media metadata and images
- **TTL** — Configurable time-to-live

### Optimization Tips

1. Adjust cache TTL based on your needs
2. Enable transcoding for bandwidth-limited networks
3. Use a reverse proxy for load balancing
4. Monitor database performance with `VACUUM` and `REINDEX`

## Troubleshooting

### Server Won't Start

```bash
# Check logs
docker-compose logs lampac-server

# Verify port availability
lsof -i :9116

# Check configuration
cat lampac-docker/config/init.conf.json
```

### App Can't Connect

1. Verify server is running: `curl http://server-ip:9116/api/health`
2. Check firewall allows port 9116
3. Verify correct server URL in app settings
4. Check network connectivity

### Slow Performance

1. Check server CPU and memory usage
2. Verify cache is working
3. Reduce cache TTL if storage is limited
4. Enable transcoding for bandwidth-limited networks

See [DEPLOYMENT.md](./DEPLOYMENT.md) for more troubleshooting tips.

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE) file for details.

## Acknowledgments

- Inspired by [Lampac](https://github.com/immisterio/Lampac)
- Built with [React Native](https://reactnative.dev/) and [Expo](https://expo.dev/)
- Backend powered by [Node.js](https://nodejs.org/) and [Express](https://expressjs.com/)

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Start a discussion on GitHub
- Check existing documentation

## Roadmap

- [ ] User authentication and multi-user support
- [ ] Advanced torrent streaming
- [ ] Subtitle management and sync
- [ ] Playlist creation and sharing
- [ ] Watch party / synchronized playback
- [ ] Mobile app (iOS/Android phone)
- [ ] Web UI for server management
- [ ] Advanced recommendations engine
- [ ] Parental controls
- [ ] Multi-language support

---

**Made with ❤️ for media enthusiasts**
