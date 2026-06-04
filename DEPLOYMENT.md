# Lampac-Analog: Deployment Guide

## Overview

Lampac-Analog consists of two main components:
1. **Backend Server** — Node.js/Express media aggregation service (Docker-deployable)
2. **Android TV Application** — React Native/Expo app for browsing and playing media

## Backend Server Deployment

### Prerequisites

- Docker and Docker Compose installed
- Port 9116 available (or configure a different port)
- 2GB+ free disk space for cache and database

### Quick Start with Docker Compose

```bash
# Clone the repository
git clone https://github.com/yourusername/lampac-analog.git
cd lampac-analog

# Create data directories
mkdir -p lampac-docker/config lampac-docker/data lampac-docker/cache

# Copy and customize configuration
cp config/init.conf.json lampac-docker/config/init.conf.json

# Start the server
docker-compose up -d

# Check logs
docker-compose logs -f lampac-server
```

The server will be available at `http://localhost:9116`.

### Configuration

Edit `lampac-docker/config/init.conf.json` to customize:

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
    "tmdb": { "enabled": true, "apiKey": "YOUR_TMDB_KEY" }
  },
  "cache": {
    "ttl": 3600,
    "maxSize": "1GB"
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
| `LOG_LEVEL` | `info` | Logging level (debug, info, warn, error) |
| `TMDB_API_KEY` | - | The Movie Database API key |

### Volume Mounts

| Host Path | Container Path | Purpose |
|-----------|-----------------|---------|
| `./lampac-docker/config/init.conf.json` | `/app/config/init.conf.json` | Configuration |
| `./lampac-docker/data` | `/app/data` | Database and user data |
| `./lampac-docker/cache` | `/app/cache` | Media cache |

### Health Check

```bash
curl http://localhost:9116/api/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-06-04T20:00:00.000Z",
  "uptime": 123.45
}
```

### Stopping the Server

```bash
docker-compose down
```

### Updating the Server

```bash
docker-compose pull
docker-compose up -d
```

## Android TV Application

### Building the APK

The Android TV app is built using Expo and React Native. To generate an APK for Android TV:

1. **Prerequisites**
   - Node.js 22.x
   - pnpm package manager
   - Expo CLI

2. **Build Steps**

```bash
# Install dependencies
pnpm install

# Configure server URL (in app settings or environment)
# Set EXPO_PUBLIC_API_URL=http://your-server:9116

# Build for Android
pnpm run android

# Or build APK for distribution
eas build --platform android --profile preview
```

### Configuration

In the app settings screen, configure:
- **Server URL**: `http://your-server-ip:9116`
- **API Key**: (if authentication is enabled)

### Testing on Android TV

1. **Using Emulator**
   ```bash
   pnpm run android
   ```

2. **Using Physical Device**
   - Enable Developer Mode on Android TV
   - Connect via ADB
   - Run: `pnpm run android`

3. **Using Expo Go**
   - Install Expo Go on Android TV
   - Scan QR code from: `pnpm run qr`

## Network Configuration

### Local Network (Same WiFi)

```
Android TV App → Server (192.168.1.100:9116)
```

Configure in app settings:
```
Server URL: http://192.168.1.100:9116
```

### Remote Access (Different Networks)

For accessing the server from outside your local network:

1. **Port Forwarding**
   - Configure your router to forward port 9116 to your server
   - Use your public IP or domain name

2. **VPN**
   - Set up a VPN server on your network
   - Connect Android TV via VPN
   - Use local IP address

3. **Reverse Proxy (Recommended)**
   - Use nginx or similar to proxy requests
   - Add SSL/TLS encryption
   - Example nginx config:
   ```nginx
   server {
       listen 443 ssl;
       server_name your-domain.com;
       
       ssl_certificate /path/to/cert.pem;
       ssl_certificate_key /path/to/key.pem;
       
       location / {
           proxy_pass http://localhost:9116;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

## Performance Optimization

### Caching

The server implements multi-layer caching:
- **In-memory cache** — Fast access for frequently requested data
- **Persistent cache** — Stores media metadata and images
- **TTL** — Configurable time-to-live for cache entries

Adjust cache settings in `init.conf.json`:
```json
{
  "cache": {
    "ttl": 3600,
    "maxSize": "1GB"
  }
}
```

### Database Optimization

The SQLite database stores:
- User bookmarks
- Watch history
- Playback timestamps

Periodic cleanup:
```bash
# Inside container
sqlite3 /app/data/lampac.db "VACUUM;"
```

### Transcoding

For lower-bandwidth connections, enable transcoding:
```json
{
  "transcoding": {
    "enabled": true,
    "maxConcurrent": 5
  }
}
```

## Troubleshooting

### Server Won't Start

```bash
# Check logs
docker-compose logs lampac-server

# Verify port is not in use
lsof -i :9116

# Check configuration file
cat lampac-docker/config/init.conf.json
```

### App Can't Connect to Server

1. Verify server is running: `curl http://server-ip:9116/api/health`
2. Check firewall rules allow port 9116
3. Verify app has correct server URL in settings
4. Check network connectivity between app and server

### Slow Performance

1. Check server CPU and memory usage
2. Verify cache is working: `curl http://server-ip:9116/api/config`
3. Reduce cache TTL if storage is limited
4. Enable transcoding for bandwidth-limited networks

### Database Corruption

```bash
# Backup database
cp lampac-docker/data/lampac.db lampac-docker/data/lampac.db.backup

# Rebuild database
docker-compose exec lampac-server sqlite3 /app/data/lampac.db "REINDEX;"
```

## Security Considerations

### Authentication

Enable API key authentication:
```json
{
  "security": {
    "requireAuth": true,
    "apiKey": "your-secret-key"
  }
}
```

### HTTPS

Always use HTTPS for remote access. Use a reverse proxy with SSL/TLS certificates.

### Firewall Rules

Restrict access to port 9116:
```bash
# Allow only from local network
ufw allow from 192.168.1.0/24 to any port 9116
```

### API Rate Limiting

Implement rate limiting in your reverse proxy or firewall to prevent abuse.

## Backup and Recovery

### Backup Data

```bash
# Backup database and cache
tar -czf lampac-backup.tar.gz lampac-docker/

# Backup configuration only
cp lampac-docker/config/init.conf.json init.conf.json.backup
```

### Restore Data

```bash
# Extract backup
tar -xzf lampac-backup.tar.gz

# Restart server
docker-compose up -d
```

## Monitoring

### Health Checks

```bash
# Check server health
curl http://localhost:9116/api/health

# Monitor logs
docker-compose logs -f --tail=100 lampac-server

# Check resource usage
docker stats lampac-server
```

### Metrics

Monitor these metrics for optimal performance:
- Response time (target: < 500ms)
- Cache hit rate (target: > 80%)
- Database query time (target: < 100ms)
- Memory usage (target: < 500MB)

## Advanced Configuration

### Custom Providers

Add custom media providers by creating provider modules in `server/modules/providers/`.

### Webhook Integration

Configure webhooks for external notifications:
```json
{
  "webhooks": {
    "onMediaAdded": "http://your-webhook-url/media-added",
    "onError": "http://your-webhook-url/error"
  }
}
```

### Database Migration

To use PostgreSQL instead of SQLite:
1. Update `server/modules/database.ts`
2. Set `DATABASE_URL` environment variable
3. Restart server

## Support and Contribution

For issues, feature requests, or contributions:
- GitHub Issues: https://github.com/yourusername/lampac-analog/issues
- GitHub Discussions: https://github.com/yourusername/lampac-analog/discussions

## License

This project is licensed under the MIT License. See LICENSE file for details.
