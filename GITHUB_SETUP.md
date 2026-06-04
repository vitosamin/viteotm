# GitHub Setup Instructions

## Prerequisites

- GitHub account (vitosamin)
- Git installed locally
- SSH key configured for GitHub (recommended)

## Step 1: Create Repository on GitHub

1. Go to https://github.com/new
2. Fill in the following details:
   - **Repository name**: `viteotm`
   - **Description**: `Self-hosted media aggregation platform with Android TV app and Docker backend`
   - **Visibility**: Public (or Private if preferred)
   - **Initialize with**: Leave unchecked (we already have files)

3. Click "Create repository"

## Step 2: Add Remote and Push Code

```bash
# Navigate to project directory
cd /home/ubuntu/lampac-analog

# Add GitHub remote
git remote add origin https://github.com/vitosamin/viteotm.git

# Rename branch to main (if needed)
git branch -M main

# Push code to GitHub
git push -u origin main
```

## Step 3: Verify on GitHub

1. Visit https://github.com/vitosamin/viteotm
2. Verify all files are uploaded
3. Check the README displays correctly

## Step 4: Configure GitHub Settings (Optional)

### Enable GitHub Pages (for documentation)
1. Go to Settings → Pages
2. Select "main" branch as source
3. Documentation will be available at: https://vitosamin.github.io/viteotm

### Add Topics
1. Go to Settings → General
2. Add topics: `media-aggregation`, `android-tv`, `docker`, `node.js`, `react-native`

### Enable Discussions
1. Go to Settings → General
2. Enable "Discussions" for community engagement

## Step 5: Add GitHub Actions (CI/CD)

Create `.github/workflows/build.yml`:

```yaml
name: Build and Test

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '22'
    
    - name: Install dependencies
      run: pnpm install
    
    - name: Type check
      run: pnpm run check
    
    - name: Lint
      run: pnpm run lint
    
    - name: Build
      run: pnpm run build
```

## Step 6: Add Release Notes

1. Go to Releases
2. Click "Create a new release"
3. Tag: `v1.0.0`
4. Title: `Lampac-Analog v1.0.0 - Initial Release`
5. Description:
```
## Features
- Multi-source media aggregation (TMDB, Torrents, VOD)
- Docker-deployable backend server
- Android TV application with React Native/Expo
- Real-time search across providers
- Bookmark and watch history tracking

## Installation
See [DEPLOYMENT.md](https://github.com/vitosamin/viteotm/blob/main/DEPLOYMENT.md)

## Documentation
- [Architecture](https://github.com/vitosamin/viteotm/blob/main/ARCHITECTURE.md)
- [Providers](https://github.com/vitosamin/viteotm/blob/main/PROVIDERS.md)
- [Deployment Guide](https://github.com/vitosamin/viteotm/blob/main/DEPLOYMENT.md)
```

## Port Configuration

The project now uses **port 9116** by default:

- **Backend Server**: `http://localhost:9116`
- **Docker Compose**: Maps port 9116 to container
- **Android TV App**: Connects to `http://server-ip:9116`

To change the port:
1. Update `config/init.conf.json` - `listen.port`
2. Update `docker-compose.yaml` - `ports` and `PORT` environment variable
3. Update `lib/api-client.ts` - `DEFAULT_SERVER_URL`

## Useful GitHub URLs

- Repository: https://github.com/vitosamin/viteotm
- Issues: https://github.com/vitosamin/viteotm/issues
- Pull Requests: https://github.com/vitosamin/viteotm/pulls
- Discussions: https://github.com/vitosamin/viteotm/discussions
- Wiki: https://github.com/vitosamin/viteotm/wiki

## Next Steps

1. **Add Collaborators** (if needed)
   - Settings → Collaborators → Add people

2. **Set up Branch Protection**
   - Settings → Branches → Add rule for main branch

3. **Enable Security Features**
   - Settings → Security & analysis → Enable Dependabot

4. **Create Issues for Features**
   - Use GitHub Issues to track feature requests and bugs

## Troubleshooting

### Authentication Error
```bash
# If using HTTPS, generate personal access token:
# 1. Go to Settings → Developer settings → Personal access tokens
# 2. Generate new token with repo scope
# 3. Use token as password when pushing

# Or use SSH (recommended):
# 1. Generate SSH key: ssh-keygen -t ed25519
# 2. Add to GitHub: Settings → SSH and GPG keys
# 3. Use SSH URL: git@github.com:vitosamin/viteotm.git
```

### Large Files
If you have large files, consider using Git LFS:
```bash
git lfs install
git lfs track "*.mp4"
git add .gitattributes
git commit -m "Add Git LFS tracking"
```

## License

This project is licensed under the MIT License. See LICENSE file for details.
