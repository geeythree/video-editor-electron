import React from 'react';

const Inspector = ({ videoInfo, videoPath }) => {
  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    const mb = bytes / (1024 * 1024);
    if (mb >= 1024) {
      return `${(mb / 1024).toFixed(2)} GB`;
    }
    return `${mb.toFixed(2)} MB`;
  };

  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getFileName = () => {
    if (!videoPath) return 'No file selected';
    return videoPath.split('/').pop();
  };

  return (
    <div className="w-72 border-l border-gray-700 bg-gray-900/50 backdrop-blur-sm p-6 overflow-y-auto">
      <div className="space-y-6">
        {/* File Name */}
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            File Name
          </h2>
          <p className="text-sm text-white break-all">{getFileName()}</p>
        </div>

        {/* Information */}
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Information
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Dimensions</span>
              <span className="text-white font-medium">
                {videoInfo?.width && videoInfo?.height
                  ? `${videoInfo.width}×${videoInfo.height}`
                  : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Duration</span>
              <span className="text-white font-medium">
                {formatDuration(videoInfo?.duration)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Size</span>
              <span className="text-white font-medium">
                {formatFileSize(videoInfo?.size)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Frame Rate</span>
              <span className="text-white font-medium">
                {videoInfo?.fps ? `${videoInfo.fps.toFixed(2)} fps` : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Codecs */}
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Codecs
          </h2>
          <p className="text-sm text-white">H.264, AAC</p>
        </div>
      </div>
    </div>
  );
};

export default Inspector;
