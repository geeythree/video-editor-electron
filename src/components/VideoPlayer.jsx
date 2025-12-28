import React, { forwardRef, useEffect, useState } from 'react';

const VideoPlayer = forwardRef(({ videoPath, rotation, onTimeUpdate }, ref) => {
  const [error, setError] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (ref.current) {
      const handleTimeUpdate = () => {
        onTimeUpdate(ref.current.currentTime);
      };

      const handleLoadedData = () => {
        setIsLoaded(true);
        setError(null);
      };

      const handleError = (e) => {
        console.error('Video error:', e);
        setError(`Failed to load video: ${e.target.error?.message || 'Unknown error'}`);
      };

      ref.current.addEventListener('timeupdate', handleTimeUpdate);
      ref.current.addEventListener('loadeddata', handleLoadedData);
      ref.current.addEventListener('error', handleError);

      return () => {
        ref.current?.removeEventListener('timeupdate', handleTimeUpdate);
        ref.current?.removeEventListener('loadeddata', handleLoadedData);
        ref.current?.removeEventListener('error', handleError);
      };
    }
  }, [ref, onTimeUpdate]);

  const getRotationTransform = () => {
    return `rotate(${rotation}deg)`;
  };

  const togglePlay = () => {
    if (ref.current) {
      if (ref.current.paused) {
        ref.current.play();
        setIsPlaying(true);
      } else {
        ref.current.pause();
        setIsPlaying(false);
      }
    }
  };

  // Calculate proper sizing based on rotation
  const isRotated90or270 = rotation % 180 !== 0;

  // For 90/270 rotation, we need to swap width/height constraints
  const getVideoStyle = () => {
    const baseStyle = {
      transform: getRotationTransform(),
      transition: 'transform 300ms',
      objectFit: 'contain'
    };

    if (isRotated90or270) {
      // When rotated 90/270, constrain the video more aggressively
      return {
        ...baseStyle,
        maxWidth: '60vh',
        maxHeight: '60vh',
        width: 'auto',
        height: 'auto'
      };
    }

    return {
      ...baseStyle,
      maxWidth: '100%',
      maxHeight: '100%',
      width: 'auto',
      height: 'auto'
    };
  };

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-black" style={{ overflow: 'hidden' }}>
      {/* Video with rotation */}
      <video
        ref={ref}
        src={videoPath.startsWith('file://') ? videoPath : `file://${videoPath}`}
        style={getVideoStyle()}
        autoPlay={false}
        onClick={togglePlay}
      />

      {/* Custom Play/Pause Button (doesn't rotate) */}
      <button
        onClick={togglePlay}
        className="absolute bottom-4 left-4 w-12 h-12 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center hover:bg-black/80 transition-colors"
      >
        {isPlaying ? (
          // Pause icon
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
          </svg>
        ) : (
          // Play icon
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z"/>
          </svg>
        )}
      </button>

      {/* Error message */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-8">
          <div className="glass-panel p-6 max-w-md">
            <div className="text-red-400 font-semibold mb-2">Video Error</div>
            <div className="text-sm text-macos-text-secondary mb-4">{error}</div>
            <div className="text-xs text-macos-text-secondary">
              <strong>Tip:</strong> Make sure you're running the full Electron app with `npm run dev`
              <br/>
              The browser-only version cannot access local files.
            </div>
          </div>
        </div>
      )}

      {/* Loading indicator */}
      {!isLoaded && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60">
          <div className="text-macos-text-secondary">Loading video...</div>
        </div>
      )}

      {/* Rotation indicator */}
      {rotation !== 0 && (
        <div className="absolute top-4 right-4 glass-panel px-3 py-1 text-sm">
          Rotated {rotation}°
        </div>
      )}
    </div>
  );
});

export default VideoPlayer;
