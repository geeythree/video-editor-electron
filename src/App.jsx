import React, { useState, useRef } from 'react';
import VideoPlayer from './components/VideoPlayer';
import Timeline from './components/Timeline';
import Inspector from './components/Inspector';
import VideoList from './components/VideoList';

const { ipcRenderer } = window.require('electron');

function App() {
  const [videoPath, setVideoPath] = useState(null);
  const [videoInfo, setVideoInfo] = useState(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [trimRange, setTrimRange] = useState({ start: 0, end: 0 });
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const videoRef = useRef(null);

  const handleSelectFolder = async () => {
    const path = await ipcRenderer.invoke('select-folder');
    if (path) {
      loadVideo(path);
    }
  };

  const loadVideo = async (path) => {
    setVideoPath(path);

    // Get video metadata
    const info = await ipcRenderer.invoke('get-video-info', path);
    setVideoInfo(info);
    setTrimRange({ start: 0, end: info.duration });
    setRotation(0);
    setCurrentTime(0);
  };

  const handleRotate = (degrees) => {
    setRotation((prev) => (prev + degrees) % 360);
  };

  const handleApplyEdits = async () => {
    if (!videoPath) return;

    setProcessing(true);
    setProgress(0);

    // Listen for progress updates
    const progressHandler = (event, percent) => {
      setProgress(percent);
    };
    ipcRenderer.on('process-progress', progressHandler);

    try {
      // Create output path in "compressed" subfolder
      const videoDir = videoPath.substring(0, videoPath.lastIndexOf('/'));
      const videoFileName = videoPath.split('/').pop();
      const compressedDir = `${videoDir}/compressed`;
      const outputPath = `${compressedDir}/${videoFileName}`;

      // Process video (trim + rotate + compress in ONE pass - much faster!)
      const result = await ipcRenderer.invoke('process-video', {
        inputPath: videoPath,
        outputPath,
        startTime: trimRange.start,
        endTime: trimRange.end,
        degrees: rotation,
        duration: videoInfo.duration
      });

      const message = result.outputSizeMB
        ? `Video processed successfully!\nOutput size: ${result.outputSizeMB.toFixed(2)}MB\nSaved to: compressed/${videoFileName}`
        : `Video processed successfully!\nSaved to: compressed/${videoFileName}`;
      alert(message);
      setProcessing(false);
    } catch (error) {
      alert(`Error processing video: ${error.message}`);
      setProcessing(false);
    } finally {
      // Clean up listener
      ipcRenderer.removeListener('process-progress', progressHandler);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white overflow-hidden">
      {/* Header */}
      <div className="h-14 bg-gray-800/50 backdrop-blur-sm border-b border-gray-700 flex items-center justify-between px-6">
        <h1 className="text-lg font-semibold">Video Editor Pro</h1>
        <button
          onClick={handleSelectFolder}
          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition-colors"
        >
          📁 {videoPath ? 'Open Another Folder' : 'Open Folder'}
        </button>
      </div>

      {videoPath ? (
        <>
          {/* Main Content: Video List + Stage + Inspector */}
          <div className="flex flex-1 overflow-hidden">
            {/* Video List (Left Sidebar) */}
            <VideoList
              currentVideoPath={videoPath}
              onVideoSelect={loadVideo}
            />

            {/* Stage (Video Preview) */}
            <div className="flex-1 flex flex-col bg-black overflow-hidden">
              {/* Video Player */}
              <div className="flex-1 w-full h-full overflow-hidden">
                <VideoPlayer
                  ref={videoRef}
                  videoPath={videoPath}
                  rotation={rotation}
                  onTimeUpdate={setCurrentTime}
                />
              </div>
            </div>

            {/* Inspector (Right Sidebar) */}
            <Inspector videoInfo={videoInfo} videoPath={videoPath} />
          </div>

          {/* Bottom Control Panel */}
          <div className="bg-gray-800/95 backdrop-blur-sm border-t border-gray-700 p-4 max-w-full">
            <div className="space-y-4 max-w-full">
              {/* Timeline */}
              <div className="w-full">
                <Timeline
                  duration={videoInfo?.duration || 0}
                  currentTime={currentTime}
                  trimRange={trimRange}
                  onTrimChange={setTrimRange}
                  onSeek={(time) => {
                    if (videoRef.current) {
                      videoRef.current.currentTime = time;
                    }
                  }}
                />
              </div>

              {/* Controls Row */}
              <div className="flex items-center justify-between gap-4 flex-wrap">
                {/* Rotation Controls */}
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-sm text-gray-400 font-medium">Rotate:</span>
                  <button
                    onClick={() => handleRotate(90)}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
                    title="Rotate 90° Clockwise"
                  >
                    90°
                  </button>
                  <button
                    onClick={() => handleRotate(180)}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
                    title="Rotate 180°"
                  >
                    180°
                  </button>
                  <button
                    onClick={() => handleRotate(270)}
                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
                    title="Rotate 270°"
                  >
                    270°
                  </button>
                  {rotation !== 0 && (
                    <button
                      onClick={() => handleRotate(-rotation)}
                      className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg text-sm transition-colors"
                    >
                      Reset
                    </button>
                  )}
                </div>

                {/* Status & Save */}
                <div className="flex items-center gap-4 flex-shrink-0">
                  {/* Status */}
                  <div className="text-sm whitespace-nowrap">
                    {(rotation !== 0 || trimRange.start > 0 || trimRange.end < (videoInfo?.duration || 0)) ? (
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></span>
                        <span className="text-yellow-400">Unsaved changes</span>
                      </div>
                    ) : (
                      <span className="text-gray-500">No changes</span>
                    )}
                  </div>

                  {/* Compress & Save Button */}
                  {processing ? (
                    <div className="flex items-center gap-3 px-4">
                      <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 transition-all duration-300"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="text-sm text-blue-400">{Math.round(progress)}%</span>
                    </div>
                  ) : (
                    <button
                      onClick={handleApplyEdits}
                      disabled={!(rotation !== 0 || trimRange.start > 0 || trimRange.end < (videoInfo?.duration || 0))}
                      className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                        (rotation !== 0 || trimRange.start > 0 || trimRange.end < (videoInfo?.duration || 0))
                          ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30'
                          : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      Compress & Save
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
          <div className="text-center">
            <div className="text-6xl mb-6">📁</div>
            <h2 className="text-2xl font-semibold mb-3">No Folder Selected</h2>
            <p className="text-gray-400 mb-8 max-w-md">
              Select a folder containing videos to start editing with rotation, trimming, and compression
            </p>
            <button
              onClick={handleSelectFolder}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors shadow-lg shadow-blue-600/30"
            >
              📁 Open Folder
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
