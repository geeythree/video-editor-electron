import React from 'react';

const Toolbar = ({ rotation, onRotate, onApplyEdits, trimRange, duration, processing, progress }) => {
  const hasChanges = rotation !== 0 || trimRange.start > 0 || trimRange.end < duration;

  return (
    <div className="glass-panel p-4">
      <div className="flex items-center justify-between gap-4">
        {/* Rotation controls */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-macos-text-secondary mr-2">Rotate:</span>

          <button
            onClick={() => onRotate(90)}
            className="macos-button-secondary flex items-center gap-2"
            title="Rotate 90° Clockwise"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            90°
          </button>

          <button
            onClick={() => onRotate(180)}
            className="macos-button-secondary"
            title="Rotate 180°"
          >
            180°
          </button>

          <button
            onClick={() => onRotate(270)}
            className="macos-button-secondary"
            title="Rotate 270° (90° Counter-Clockwise)"
          >
            270°
          </button>

          {rotation !== 0 && (
            <button
              onClick={() => onRotate(-rotation)}
              className="macos-button-secondary text-xs"
            >
              Reset
            </button>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 text-center">
          {hasChanges ? (
            <div className="text-sm">
              <span className="text-macos-yellow">⚠</span> Unsaved changes
              {rotation !== 0 && <span className="ml-2">• Rotation: {rotation}°</span>}
              {(trimRange.start > 0 || trimRange.end < duration) && (
                <span className="ml-2">
                  • Trim: {formatTime(trimRange.start)} - {formatTime(trimRange.end)}
                </span>
              )}
            </div>
          ) : (
            <div className="text-sm text-macos-text-secondary">
              No changes
            </div>
          )}
        </div>

        {/* Apply button */}
        <div className="flex items-center gap-2">
          {processing ? (
            <div className="flex items-center gap-3 px-4 py-2">
              <div className="w-32 h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-macos-accent transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-sm">{Math.round(progress)}%</span>
            </div>
          ) : (
            <button
              onClick={onApplyEdits}
              disabled={!hasChanges}
              className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
                hasChanges
                  ? 'bg-macos-accent hover:bg-opacity-80'
                  : 'bg-white/10 text-macos-text-secondary cursor-not-allowed'
              }`}
            >
              Compress & Save
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export default Toolbar;
