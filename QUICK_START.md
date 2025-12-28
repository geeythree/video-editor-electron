# Quick Start Guide

## What's Ready

Your Electron + React + FFmpeg video editor is fully set up with:

✅ **Dependencies installed** (511 packages)
✅ **FFmpeg detected** at `/opt/homebrew/bin/ffmpeg`
✅ **Dev server running** on http://localhost:3000
✅ **macOS-style UI** with glassmorphism design
✅ **Real-time video preview** with instant rotation
✅ **Timeline trimmer** with yellow handles and ghosting effect

## Directory Structure

```
video-editor-electron/
├── main.js                      # Electron main process + FFmpeg IPC
├── package.json                 # Dependencies + scripts
├── vite.config.js              # Vite dev server (port 3000)
├── tailwind.config.js          # macOS color theme
├── postcss.config.js           # Tailwind PostCSS config
├── index.html                  # Entry HTML
├── src/
│   ├── main.jsx                # React entry point
│   ├── index.css               # Tailwind + glassmorphism styles
│   ├── App.jsx                 # Main app logic
│   └── components/
│       ├── VideoPlayer.jsx     # HTML5 video with CSS rotation
│       ├── Timeline.jsx        # Scrubber with yellow handles
│       └── Toolbar.jsx         # Rotation controls + save button
└── README.md                   # Full documentation
```

## Running the App

### Option 1: Full App (Electron + React)
```bash
cd video-editor-electron
npm run dev
```

This starts:
- Vite dev server on port 3000
- Electron window with hot reload
- DevTools open automatically

### Option 2: React Only (Browser Preview)
```bash
cd video-editor-electron
npm run dev:react
```

Then open http://localhost:3000 in your browser.

**Note:** FFmpeg features won't work in browser-only mode (no Electron IPC).

## How to Use

1. **Launch the app**: `npm run dev`
2. **Select a video**: Click "Select Video" button
3. **Trim the video**:
   - Drag yellow handles on timeline to set start/end points
   - Areas outside trim range show ghosting effect
   - Click anywhere on timeline to scrub
4. **Rotate the video**:
   - Click 90°, 180°, or 270° buttons
   - Preview updates instantly with CSS transform
5. **Apply & Save**:
   - Click "Apply & Save" button
   - Edited video saves as `*_edited.mp4` in same folder
   - Progress bar shows processing status

## Key Features Implemented

### 1. Real-Time Preview
- **Instant rotation**: CSS `transform: rotate()` updates immediately
- **No lag**: Preview uses CSS, actual processing happens on save
- **Scrubbing**: Drag playhead or click timeline for instant seeking

### 2. macOS-Style Timeline
- **Yellow trim handles**: Drag to set start/end points
- **Ghosting effect**: Trimmed-out sections show dark overlay
- **Visual feedback**: Yellow border highlights active trim range
- **Smooth dragging**: Frame-accurate seeking while dragging

### 3. FFmpeg Processing
- **Fast trimming**: Uses `-c copy` for stream copy (no re-encoding)
- **Quality rotation**: Re-encodes only when rotating
- **Progress tracking**: Real-time progress updates via IPC
- **Metadata extraction**: Auto-detects duration, resolution, FPS

### 4. Glassmorphism UI
- **macOS Big Sur style**: Frosted glass panels with blur
- **Yellow accents**: Consistent with macOS system yellow
- **Blue highlights**: macOS accent blue for primary actions
- **Smooth animations**: 200-300ms transitions for all interactions

## IPC Channels (Electron ↔ React)

The app uses these IPC channels for communication:

| Channel | Purpose | Parameters |
|---------|---------|------------|
| `select-video` | Open file dialog | None |
| `get-video-info` | Extract metadata | `videoPath` |
| `rotate-video` | Rotate with FFmpeg | `inputPath, outputPath, degrees` |
| `trim-video` | Trim with stream copy | `inputPath, outputPath, startTime, endTime` |
| `compress-video` | Compress to target quality | `inputPath, outputPath, crf` |
| `extract-thumbnails` | Generate timeline thumbs | `videoPath, count` |

## Next Steps

### Immediate Enhancements
1. **Test the app**: Select a video and try trimming/rotating
2. **Handle edge cases**: Test with very short/long videos
3. **Add error messages**: Show user-friendly errors if FFmpeg fails

### Feature Additions
1. **Batch processing**: Process multiple videos at once
2. **Thumbnail filmstrip**: Show actual video frames in timeline
3. **Export presets**: One-click Instagram/YouTube optimization
4. **Drag-and-drop**: Drop video files directly into window
5. **Undo/Redo**: Track edit history

### Integration with Existing Tools
The existing Python scripts in the parent directory can be integrated:
- `preprocess_videos.py` → Batch processing backend
- `sequential_rename.py` → Post-processing renaming
- `check_duplicates.py` → Pre-processing validation

## Troubleshooting

### Dev server not starting
```bash
# Kill any process on port 3000
lsof -ti:3000 | xargs kill -9

# Restart
npm run dev:react
```

### Electron window blank
- Check console for errors
- Ensure Vite dev server is running first
- Wait for "ready in Xms" message before opening Electron

### FFmpeg errors
```bash
# Verify FFmpeg installation
ffmpeg -version

# Should show version info
```

### Video not loading
- Check file path has no special characters
- Ensure video format is supported (MP4, MOV, AVI, MKV)
- Try with a different video file

## Current Dev Server Status

The Vite dev server is currently running on http://localhost:3000

To launch the Electron app:
```bash
cd video-editor-electron
npm run dev
```

Or open http://localhost:3000 in your browser for React-only preview.

## Build for Production

When ready to distribute:

```bash
npm run build          # Build React app to dist/
npm run start          # Run Electron with production build
```

For packaged app:
```bash
npx electron-builder  # Creates .dmg for macOS
```
