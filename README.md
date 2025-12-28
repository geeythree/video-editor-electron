# Video Editor Pro - Electron + React + FFmpeg

A professional video editor with macOS-inspired UI for trimming, rotating, and compressing videos.

## Features

- **Real-time Preview**: Instant rotation preview with CSS transforms
- **macOS-Style Timeline**: Yellow trim handles with ghosting effect
- **Video Playback**: Built-in HTML5 video player with scrubbing
- **FFmpeg Processing**: Fast trimming with stream copy, quality compression
- **Glassmorphism UI**: Beautiful macOS Big Sur-inspired design

## Prerequisites

- **Node.js**: Version 16 or higher
- **FFmpeg**: Must be installed and available in PATH

### Install FFmpeg

macOS:
```bash
brew install ffmpeg
```

Windows:
```bash
choco install ffmpeg
```

Linux:
```bash
sudo apt install ffmpeg  # Debian/Ubuntu
sudo dnf install ffmpeg  # Fedora
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Run development mode:
```bash
npm run dev
```

This will start:
- Vite dev server on http://localhost:3000
- Electron app window with hot reload

## Usage

1. Click "Select Video" to choose a video file
2. Use the timeline to trim:
   - Drag yellow handles to set start/end points
   - Dragged areas show ghosting effect
   - Click timeline to scrub playback
3. Rotate video:
   - Click 90°, 180°, or 270° buttons
   - Preview updates instantly
4. Click "Apply & Save" to process video
   - Trimmed/rotated video saves as `*_edited.mp4`

## Architecture

### Frontend (React + Vite)
- `src/App.jsx` - Main application logic
- `src/components/VideoPlayer.jsx` - HTML5 video with rotation
- `src/components/Timeline.jsx` - Timeline scrubber with trim handles
- `src/components/Toolbar.jsx` - Rotation controls and save button

### Backend (Electron Main Process)
- `main.js` - Electron main process with IPC handlers
- FFmpeg operations via fluent-ffmpeg

### IPC Channels
- `select-video` - Open file dialog
- `get-video-info` - Extract duration/metadata
- `rotate-video` - Rotate video with FFmpeg
- `trim-video` - Trim video with stream copy
- `compress-video` - Compress to target size/quality

## Tech Stack

- **Electron 28** - Desktop app framework
- **React 18** - UI library
- **Vite 5** - Build tool with hot reload
- **Tailwind CSS 3** - Styling with glassmorphism
- **fluent-ffmpeg** - FFmpeg wrapper for Node.js

## Build for Production

```bash
npm run build
```

This creates an optimized production build.

## Troubleshooting

### FFmpeg not found
- Ensure FFmpeg is installed: `ffmpeg -version`
- Add FFmpeg to system PATH

### Video not loading
- Check file path permissions
- Supported formats: MP4, MOV, AVI, MKV

### Timeline scrubbing slow
- Large videos may need optimization
- Consider generating thumbnails for timeline

## Next Features (Roadmap)

- [ ] Batch processing multiple videos
- [ ] Thumbnail filmstrip in timeline
- [ ] Export presets (Instagram, YouTube, etc.)
- [ ] Video compression with target size
- [ ] Drag-and-drop video import
