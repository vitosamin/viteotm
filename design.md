# Lampac-Analog Android TV App: Design Document

## Overview

The Lampac-Analog Android TV application is a media browser and player designed for large-screen TV viewing. The design prioritizes **remote control navigation**, **quick content discovery**, and **seamless playback**.

## Design Principles

1. **D-Pad Navigation First** — All interactions must work with TV remote D-pad
2. **Large Touch Targets** — Buttons and cards sized for comfortable TV viewing
3. **Minimal Text Input** — Avoid on-screen keyboards; use voice search when possible
4. **Fast Content Discovery** — Reduce navigation depth to reach playable content
5. **Visual Hierarchy** — Clear focus indicators for remote navigation
6. **Consistent Spacing** — Generous padding and margins for TV viewing distance

## Screen Structure

### 1. Home Screen (Entry Point)
**Purpose**: Showcase featured content and provide quick access to main features

**Layout**:
- **Header** (Top)
  - App logo/title
  - Settings icon (top-right)
  
- **Featured Carousel** (Hero Section)
  - Large poster image (16:9 aspect ratio)
  - Title overlay
  - Brief description
  - "Play" and "Add to Bookmarks" buttons
  - Auto-rotate every 5 seconds
  
- **Category Grid** (Main Content)
  - 4-5 categories per row
  - Large square cards (200x200dp minimum)
  - Category name overlay
  - Smooth focus transitions with scale animation
  
- **Recently Watched Section**
  - Horizontal scrolling list
  - Thumbnail cards (150x225dp)
  - Resume playback indicator
  - Title and progress bar
  
- **Quick Search Bar**
  - Accessible from any screen (top navigation)
  - Voice input support (optional)

**Navigation**:
- D-Pad Up/Down: Scroll between sections
- D-Pad Left/Right: Navigate within carousel/grid
- Select: Open category or play media
- Back: Exit app (or show menu)

### 2. Browse Screen (Category View)
**Purpose**: Display all media in a selected category with filtering and sorting

**Layout**:
- **Header**
  - Category name
  - Back button
  - Filter/Sort options
  
- **Media Grid**
  - 3-4 items per row
  - Poster cards (150x225dp)
  - Title and rating overlay
  - Focus highlight with scale effect
  
- **Pagination**
  - "Load More" button at bottom
  - Page indicator (e.g., "Page 1 of 5")

**Navigation**:
- D-Pad: Navigate grid
- Select: Open media detail
- Back: Return to home
- Red/Green buttons: Filter/Sort options

### 3. Media Detail Screen
**Purpose**: Show comprehensive information and available sources for a media item

**Layout**:
- **Header Section** (Top)
  - Large backdrop image (full width, 16:9)
  - Title overlay (bottom-left)
  - Rating and year (bottom-left)
  
- **Info Section** (Middle)
  - Poster image (left, 100x150dp)
  - Description text (right)
  - Genres and metadata
  - "Add to Bookmarks" button
  
- **Sources Section** (Lower)
  - Available playable sources
  - Organized by provider and quality
  - Source card layout:
    - Provider name
    - Quality badge (HD, FHD, 4K)
    - "Play" button
  
- **Episodes Section** (For Series)
  - Horizontal scrolling list
  - Season selector (dropdown)
  - Episode cards with thumbnail
  - Episode number and title

**Navigation**:
- D-Pad: Scroll through sections
- Select: Play source or select episode
- Back: Return to browse

### 4. Playback Screen
**Purpose**: Full-screen video playback with controls

**Layout**:
- **Video Player** (Full Screen)
  - Centered video content
  - Transparent overlay controls (auto-hide after 3 seconds)
  
- **Control Bar** (Bottom)
  - Play/Pause button
  - Seek bar with current/total time
  - Volume control
  - Quality selector (if available)
  - Subtitle selector
  - Full-screen toggle
  - Back button
  
- **Focus Indicators**
  - Highlight current control on focus
  - Large touch targets (60x60dp minimum)

**Navigation**:
- D-Pad Up: Show controls
- D-Pad Down: Hide controls
- D-Pad Left/Right: Seek backward/forward (10s)
- Select: Play/Pause
- Back: Exit playback

### 5. Search Screen
**Purpose**: Find media across all providers

**Layout**:
- **Search Input** (Top)
  - Large text field
  - Voice input button (microphone icon)
  - Search button
  
- **Search Results** (Main)
  - Grid layout (3-4 items per row)
  - Poster cards (150x225dp)
  - Title and provider badge
  - Pagination
  
- **Search History** (When Empty)
  - Recent searches as chips
  - Quick-tap to re-search

**Navigation**:
- D-Pad: Navigate results
- Select: Open media detail
- Back: Return to home

### 6. Bookmarks Screen
**Purpose**: Access saved media

**Layout**:
- **Header**
  - "My Bookmarks" title
  - Sort/Filter options
  
- **Bookmarks Grid**
  - 3-4 items per row
  - Poster cards (150x225dp)
  - Remove button (trash icon on focus)
  
- **Empty State**
  - Message: "No bookmarks yet"
  - Suggestion: "Browse and add your favorites"

**Navigation**:
- D-Pad: Navigate grid
- Select: Open media detail
- Red button: Remove bookmark
- Back: Return to home

### 7. Settings Screen
**Purpose**: Configure app and server connection

**Layout**:
- **Server Configuration**
  - Server URL input
  - API key input (if required)
  - Test connection button
  
- **Playback Settings**
  - Default quality preference
  - Subtitle language
  - Audio language
  
- **App Settings**
  - Theme (Light/Dark)
  - Language
  - Clear cache button
  
- **About Section**
  - App version
  - Server version
  - Licenses

**Navigation**:
- D-Pad: Navigate options
- Select: Edit or toggle setting
- Back: Save and return to home

## Color Palette

| Element | Light Mode | Dark Mode | Usage |
|---------|-----------|----------|-------|
| Background | #FFFFFF | #0F0F0F | Screen background |
| Surface | #F5F5F5 | #1A1A1A | Cards and elevated surfaces |
| Primary | #FF6B35 | #FF8C42 | Buttons, highlights, focus |
| Text Primary | #1A1A1A | #FFFFFF | Main text |
| Text Secondary | #666666 | #AAAAAA | Secondary text, descriptions |
| Border | #DDDDDD | #333333 | Dividers, borders |
| Success | #4CAF50 | #66BB6A | Success states |
| Warning | #FFC107 | #FFD54F | Warning states |
| Error | #F44336 | #EF5350 | Error states |

## Typography

| Element | Font | Size | Weight | Usage |
|---------|------|------|--------|-------|
| App Title | Roboto | 32sp | Bold | Header |
| Screen Title | Roboto | 28sp | Bold | Page titles |
| Card Title | Roboto | 18sp | Medium | Media titles |
| Body Text | Roboto | 16sp | Regular | Descriptions |
| Small Text | Roboto | 14sp | Regular | Metadata, hints |
| Button Text | Roboto | 16sp | Medium | Button labels |

## Spacing & Layout

- **Padding**: 16dp standard, 24dp for major sections
- **Margin**: 8dp between elements, 16dp between sections
- **Card Spacing**: 12dp between cards in grid
- **Minimum Touch Target**: 60x60dp
- **Focus Highlight**: 4dp border or scale (1.05x)

## Animation & Transitions

| Interaction | Animation | Duration |
|-------------|-----------|----------|
| Focus Change | Scale (1.0 → 1.05) + Border | 200ms |
| Press | Scale (1.05 → 0.95) + Opacity | 100ms |
| Screen Transition | Fade in/out | 300ms |
| Carousel Auto-rotate | Fade transition | 500ms |
| List Scroll | Smooth momentum | Natural |
| Control Bar Show/Hide | Fade in/out | 300ms |

## Remote Control Mapping

| Button | Action |
|--------|--------|
| D-Pad Up | Navigate up / Scroll up |
| D-Pad Down | Navigate down / Scroll down |
| D-Pad Left | Navigate left / Seek backward |
| D-Pad Right | Navigate right / Seek forward |
| Select/OK | Confirm selection / Play |
| Back | Go back / Exit |
| Home | Return to home screen |
| Menu | Open app menu / Settings |
| Red | Bookmark / Remove |
| Green | Search / Filter |
| Yellow | Sort / Options |
| Blue | Subtitle / Audio |

## Accessibility Considerations

1. **Focus Indicators** — Clear, high-contrast focus states
2. **Text Size** — Minimum 14sp for readability at TV distance
3. **Color Contrast** — WCAG AA compliance
4. **Haptic Feedback** — Optional vibration on selection
5. **Remote-Only Navigation** — No touch required (TV remote only)

## Performance Targets

- **Screen Load Time**: < 2 seconds
- **Image Load Time**: < 1 second (with placeholder)
- **Playback Start**: < 3 seconds
- **Search Results**: < 2 seconds
- **Smooth Scrolling**: 60 FPS

## Responsive Breakpoints

- **Small TV** (32-40"): 720p (1280x720)
- **Medium TV** (43-50"): 1080p (1920x1080)
- **Large TV** (55"+): 4K (3840x2160)

All layouts adapt to these resolutions with proportional scaling.

## User Flows

### Flow 1: Browse and Play Media
```
Home Screen
  → Select Category
  → Browse Screen (Grid)
  → Select Media
  → Media Detail Screen
  → Select Source
  → Playback Screen
```

### Flow 2: Search and Play
```
Home Screen
  → Select Search
  → Search Screen
  → Enter Query
  → View Results
  → Select Media
  → Media Detail Screen
  → Select Source
  → Playback Screen
```

### Flow 3: Resume Watching
```
Home Screen
  → Select Recently Watched
  → Media Detail Screen
  → Select "Resume" Button
  → Playback Screen (Resume from timestamp)
```

### Flow 4: Manage Bookmarks
```
Home Screen
  → Select Bookmarks
  → Bookmarks Screen
  → View Saved Media
  → Select Media (or Remove)
```

## Future Enhancements

- [ ] Voice search integration
- [ ] Gesture support (swipe on remote)
- [ ] Picture-in-picture mode
- [ ] Playlist creation
- [ ] Multi-user profiles
- [ ] Parental controls
- [ ] Advanced filtering (year, rating, etc.)
- [ ] Watch party synchronization
