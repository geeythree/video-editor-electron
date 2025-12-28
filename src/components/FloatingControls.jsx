import React from 'react';

const FloatingControls = ({
  rotation,
  onRotate,
  onApplyEdits,
  trimRange,
  duration,
  processing,
  progress
}) => {
  const hasChanges = rotation !== 0 || trimRange.start > 0 || trimRange.end < duration;

  return (
    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-gray-800/90 backdrop-blur-xl rounded-2xl px-6 py-4 flex items-center gap-6 shadow-2xl border border-gray-700">
      {/* Rotation Controls */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-400 font-medium">Rotate:</span>
        <button
          onClick={() => onRotate(90)}
          className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
          title="Rotate 90° Clockwise"
        >
          90°
        </button>
        <button
          onClick={() => onRotate(180)}
          className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
          title="Rotate 180°"
        >
          180°
        </button>
        <button
          onClick={() => onRotate(270)}
          className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm transition-colors"
          title="Rotate 270°"
        >
          270°
        </button>
        {rotation !== 0 && (
          <button
            onClick={() => onRotate(-rotation)}
            className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-lg text-xs transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-gray-700"></div>

      {/* Status */}
      <div className="text-sm">
        {hasChanges ? (
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></span>
            <span className="text-yellow-400">Unsaved changes</span>
          </div>
        ) : (
          <span className="text-gray-500">No changes</span>
        )}
      </div>

      {/* Divider */}
      <div className="w-px h-8 bg-gray-700"></div>

      {/* Action Button */}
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
          onClick={onApplyEdits}
          disabled={!hasChanges}
          className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
            hasChanges
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30'
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
          }`}
        >
          Compress & Save
        </button>
      )}
    </div>
  );
};

export default FloatingControls;
