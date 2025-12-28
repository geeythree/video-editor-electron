import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import isDev from 'electron-is-dev';
import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs';
import { fileURLToPath } from 'url';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import ffprobeInstaller from '@ffprobe-installer/ffprobe';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Set FFmpeg and FFprobe paths to bundled binaries
ffmpeg.setFfmpegPath(ffmpegInstaller.path);
ffmpeg.setFfprobePath(ffprobeInstaller.path);

console.log('FFmpeg path:', ffmpegInstaller.path);
console.log('FFprobe path:', ffprobeInstaller.path);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    titleBarStyle: 'hiddenInset', // macOS-style title bar
    backgroundColor: '#1e1e1e',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true,
      webSecurity: false // Allow file:// protocol for local videos
    }
  });

  // Load React app
  const startUrl = isDev
    ? 'http://localhost:3000'
    : `file://${path.join(__dirname, 'dist/index.html')}`;

  mainWindow.loadURL(startUrl);

  // Open DevTools in development
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers

// Select folder
ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const folderPath = result.filePaths[0];

    // Get all videos in the folder
    const files = await fs.promises.readdir(folderPath);
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.m4v', '.webm'];
    const videoFiles = files
      .filter(file => videoExtensions.includes(path.extname(file).toLowerCase()))
      .sort();

    if (videoFiles.length > 0) {
      // Return the first video in the folder
      return path.join(folderPath, videoFiles[0]);
    }

    return null;
  }
  return null;
});

// Legacy: Select video file (keep for compatibility)
ipcMain.handle('select-video', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Videos', extensions: ['mp4', 'mov', 'avi', 'mkv'] }
    ]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// Get video metadata
ipcMain.handle('get-video-info', async (event, videoPath) => {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoPath, (err, metadata) => {
      if (err) {
        reject(err);
      } else {
        const videoStream = metadata.streams.find(s => s.codec_type === 'video');
        resolve({
          duration: metadata.format.duration,
          width: videoStream.width,
          height: videoStream.height,
          fps: eval(videoStream.r_frame_rate),
          size: metadata.format.size
        });
      }
    });
  });
});

// Process video (trim + rotate + compress to target size in one pass)
ipcMain.handle('process-video', async (event, { inputPath, outputPath, startTime, endTime, degrees, duration }) => {
  return new Promise((resolve, reject) => {
    // Ensure output directory exists
    const outputDir = path.dirname(outputPath);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
      console.log(`Created output directory: ${outputDir}`);
    }

    // Check input file size
    const stats = fs.statSync(inputPath);
    const fileSizeMB = stats.size / (1024 * 1024);
    const targetSizeMB = 1000;

    const cmd = ffmpeg(inputPath);

    // Apply trim if needed
    const needsTrim = startTime > 0 || endTime < duration;
    const outputDuration = needsTrim ? (endTime - startTime) : duration;

    if (needsTrim) {
      cmd.setStartTime(startTime);
      cmd.setDuration(outputDuration);
    }

    // Apply rotation if needed
    let needsRotation = degrees !== 0;
    if (needsRotation) {
      let transpose = '';
      switch(degrees) {
        case 90:
          transpose = 'transpose=1';
          break;
        case 180:
          transpose = 'transpose=2,transpose=2';
          break;
        case 270:
          transpose = 'transpose=2';
          break;
      }
      if (transpose) {
        cmd.videoFilters(transpose);
      }
    }

    // Calculate if we need compression
    const estimatedOutputSizeMB = needsTrim ? (fileSizeMB * (outputDuration / duration)) : fileSizeMB;
    const needsCompression = estimatedOutputSizeMB > targetSizeMB;

    console.log('=== Video Processing Info ===');
    console.log(`Input file size: ${fileSizeMB.toFixed(2)}MB`);
    console.log(`Input duration: ${duration.toFixed(2)}s`);
    console.log(`Output duration: ${outputDuration.toFixed(2)}s`);
    console.log(`Estimated output size: ${estimatedOutputSizeMB.toFixed(2)}MB`);
    console.log(`Target size limit: ${targetSizeMB}MB`);
    console.log(`Needs compression: ${needsCompression}`);
    console.log(`Needs rotation: ${needsRotation}`);
    console.log(`Needs trim: ${needsTrim}`);

    // Determine encoding strategy
    if (!needsRotation && !needsTrim) {
      // No changes at all - just copy
      console.log('✓ STRATEGY: No changes - using stream copy (no re-encoding)');
      cmd.outputOptions('-c copy');
    } else if (!needsRotation && needsTrim && !needsCompression) {
      // Only trimming, under 1GB - use fast copy (instant)
      console.log('✓ STRATEGY: Trim only, under 1GB - using stream copy (instant, no re-encoding)');
      cmd.outputOptions('-c copy');
    } else if (needsCompression) {
      // Video will be > 1GB - compress to target size
      const targetBitrate = Math.floor((targetSizeMB * 8192) / outputDuration);
      const maxBitrate = Math.floor(targetBitrate * 1.2);
      const bufferSize = Math.floor(targetBitrate * 2);

      console.log(`✓ STRATEGY: Video > 1GB - Compressing to ${targetSizeMB}MB`);
      console.log(`  Target bitrate: ${targetBitrate}kbps`);

      // Try hardware acceleration on macOS, fallback to software
      const isVideoToolboxAvailable = process.platform === 'darwin';

      if (isVideoToolboxAvailable) {
        console.log('  Using hardware acceleration (VideoToolbox) for faster encoding');
        cmd.outputOptions([
          '-c:v h264_videotoolbox',  // Hardware acceleration on macOS
          `-b:v ${targetBitrate}k`,
          `-maxrate ${maxBitrate}k`,
          `-bufsize ${bufferSize}k`,
          '-c:a aac',
          '-b:a 128k'
        ]);
      } else {
        cmd.outputOptions([
          '-c:v libx264',
          '-preset ultrafast',  // Changed from 'medium' to 'ultrafast' for 5-10x speed boost
          `-b:v ${targetBitrate}k`,
          `-maxrate ${maxBitrate}k`,
          `-bufsize ${bufferSize}k`,
          '-c:a aac',
          '-b:a 128k',
          '-threads 0'  // Use all available CPU threads
        ]);
      }
    } else {
      // Rotation needed but video < 1GB - use quality encoding (no size targeting)
      console.log('✓ STRATEGY: Video < 1GB with rotation - quality encoding (CRF 18)');
      console.log('  Note: Rotation requires re-encoding, but preserving quality (no compression target)');

      // Use hardware acceleration if available
      const isVideoToolboxAvailable = process.platform === 'darwin';

      if (isVideoToolboxAvailable) {
        console.log('  Using hardware acceleration (VideoToolbox)');
        cmd.outputOptions([
          '-c:v h264_videotoolbox',
          '-b:v 5000k',  // High bitrate for quality
          '-c:a copy'
        ]);
      } else {
        cmd.outputOptions([
          '-c:v libx264',
          '-preset ultrafast',  // Changed from 'veryfast' to 'ultrafast'
          '-crf 18',
          '-c:a copy',
          '-threads 0'  // Use all CPU threads
        ]);
      }
    }

    cmd
      .output(outputPath)
      .on('end', () => {
        // Check final output size
        const outputStats = fs.statSync(outputPath);
        const outputSizeMB = outputStats.size / (1024 * 1024);
        console.log(`Output file size: ${outputSizeMB.toFixed(2)}MB`);
        resolve({ success: true, outputSizeMB });
      })
      .on('error', (err) => reject(err))
      .on('progress', (progress) => {
        // Send progress updates to renderer
        if (progress.percent) {
          event.sender.send('process-progress', Math.round(progress.percent));
        }
      })
      .run();
  });
});

// Legacy rotate-video handler (kept for compatibility)
ipcMain.handle('rotate-video', async (event, { inputPath, outputPath, degrees }) => {
  return ipcMain.emit('process-video', event, { inputPath, outputPath, startTime: 0, endTime: 999999, degrees });
});

// Trim video (fast - copy codec)
ipcMain.handle('trim-video', async (event, { inputPath, outputPath, startTime, endTime }) => {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .setStartTime(startTime)
      .setDuration(endTime - startTime)
      .outputOptions('-c copy') // Fast copy, no re-encoding
      .output(outputPath)
      .on('end', () => resolve({ success: true }))
      .on('error', (err) => reject(err))
      .on('progress', (progress) => {
        event.sender.send('trim-progress', progress.percent);
      })
      .run();
  });
});

// Compress video
ipcMain.handle('compress-video', async (event, { inputPath, outputPath, crf = 28 }) => {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .outputOptions([
        '-vcodec libx264',
        `-crf ${crf}`,
        '-preset medium'
      ])
      .output(outputPath)
      .on('end', () => resolve({ success: true }))
      .on('error', (err) => reject(err))
      .on('progress', (progress) => {
        event.sender.send('compress-progress', progress.percent);
      })
      .run();
  });
});

// Get all videos in the same folder
ipcMain.handle('get-folder-videos', async (event, currentVideoPath) => {
  const dir = path.dirname(currentVideoPath);
  const files = await fs.promises.readdir(dir);

  const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.m4v', '.webm'];
  const videoFiles = files
    .filter(file => videoExtensions.includes(path.extname(file).toLowerCase()))
    .map(file => ({
      path: path.join(dir, file),
      name: file
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return videoFiles;
});

// Get thumbnail for a video
ipcMain.handle('get-thumbnail', async (event, videoPath) => {
  return new Promise((resolve, reject) => {
    const timestamp = Date.now();
    const tempDir = app.getPath('temp');
    const outputFilename = `thumb_${timestamp}.jpg`;
    const outputPath = path.join(tempDir, outputFilename);

    ffmpeg(videoPath)
      .screenshots({
        timestamps: ['10%'],
        filename: outputFilename,
        folder: tempDir,
        size: '320x180'
      })
      .on('end', () => {
        // Give filesystem a moment to write the file
        setTimeout(() => {
          try {
            // The screenshots method may append _1 to the filename
            let actualPath = outputPath;

            // Check if file exists, if not try with _1 suffix
            if (!fs.existsSync(actualPath)) {
              const baseName = path.basename(outputPath, '.jpg');
              actualPath = path.join(tempDir, `${baseName}_1.jpg`);
            }

            if (fs.existsSync(actualPath)) {
              // Convert to base64 data URL
              const imageData = fs.readFileSync(actualPath);
              const base64 = imageData.toString('base64');
              const dataUrl = `data:image/jpeg;base64,${base64}`;

              // Clean up temp file
              fs.unlinkSync(actualPath);

              resolve(dataUrl);
            } else {
              reject(new Error('Thumbnail file not found'));
            }
          } catch (err) {
            console.error('Error reading thumbnail:', err);
            reject(err);
          }
        }, 100);
      })
      .on('error', (err) => {
        console.error('Thumbnail generation error:', err);
        reject(err);
      });
  });
});

// Extract thumbnail for timeline
ipcMain.handle('extract-thumbnails', async (event, { videoPath, count = 20 }) => {
  return new Promise(async (resolve, reject) => {
    try {
      const metadata = await new Promise((res, rej) => {
        ffmpeg.ffprobe(videoPath, (err, data) => {
          if (err) rej(err);
          else res(data);
        });
      });

      const duration = metadata.format.duration;
      const interval = duration / count;
      const thumbnails = [];

      for (let i = 0; i < count; i++) {
        const timestamp = i * interval;
        const outputPath = path.join(app.getPath('temp'), `thumb_${i}.jpg`);

        await new Promise((res, rej) => {
          ffmpeg(videoPath)
            .screenshots({
              timestamps: [timestamp],
              filename: `thumb_${i}.jpg`,
              folder: app.getPath('temp'),
              size: '160x90'
            })
            .on('end', () => {
              thumbnails.push(outputPath);
              res();
            })
            .on('error', rej);
        });
      }

      resolve(thumbnails);
    } catch (error) {
      reject(error);
    }
  });
});
