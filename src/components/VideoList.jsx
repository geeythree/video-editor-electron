import React, { useEffect, useState } from 'react';

const { ipcRenderer } = window.require('electron');

const VideoList = ({ currentVideoPath, onVideoSelect }) => {
  const [videos, setVideos] = useState([]);
  const [thumbnails, setThumbnails] = useState({});
  const [durations, setDurations] = useState({});
  const [totalDuration, setTotalDuration] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentVideoPath) {
      loadFolderVideos(currentVideoPath);
    }
  }, [currentVideoPath]);

  const loadFolderVideos = async (videoPath) => {
    try {
      setLoading(true);
      const folderVideos = await ipcRenderer.invoke('get-folder-videos', videoPath);
      setVideos(folderVideos);

      let totalDurationSeconds = 0;

      // Generate thumbnails and get duration for each video
      folderVideos.forEach(async (video) => {
        try {
          // Get thumbnail
          const thumbnail = await ipcRenderer.invoke('get-thumbnail', video.path);
          setThumbnails((prev) => ({ ...prev, [video.path]: thumbnail }));

          // Get video info for duration
          const info = await ipcRenderer.invoke('get-video-info', video.path);
          setDurations((prev) => {
            const newDurations = { ...prev, [video.path]: info.duration };
            // Calculate total duration
            const total = Object.values(newDurations).reduce((sum, dur) => sum + (dur || 0), 0);
            setTotalDuration(total);
            return newDurations;
          });
        } catch (err) {
          console.error('Error loading video info:', err);
        }
      });

      setLoading(false);
    } catch (error) {
      console.error('Error loading folder videos:', error);
      setLoading(false);
    }
  };

  const getFileName = (path) => {
    return path.split('/').pop();
  };

  const formatFileName = (name) => {
    // Truncate if too long
    if (name.length > 30) {
      return name.substring(0, 27) + '...';
    }
    return name;
  };

  const formatTotalDuration = (seconds) => {
    if (!seconds) return '0m';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  return (
    <div className="w-64 bg-gray-900 border-r border-gray-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-sm font-semibold text-gray-300">Videos in Folder</h2>
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs text-gray-500">{videos.length} videos</p>
          <p className="text-xs text-blue-400 font-medium">
            {totalDuration > 0 ? formatTotalDuration(totalDuration) : '...'}
          </p>
        </div>
      </div>

      {/* Video List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            Loading videos...
          </div>
        ) : videos.length === 0 ? (
          <div className="p-4 text-center text-gray-500 text-sm">
            No videos in folder
          </div>
        ) : (
          <div className="p-2 space-y-2">
            {videos.map((video) => (
              <div
                key={video.path}
                onClick={() => onVideoSelect(video.path)}
                className={`group cursor-pointer rounded-lg overflow-hidden transition-all ${
                  video.path === currentVideoPath
                    ? 'bg-blue-600 ring-2 ring-blue-500'
                    : 'bg-gray-800 hover:bg-gray-700'
                }`}
              >
                {/* Thumbnail */}
                <div className="w-full h-28 bg-gray-700 flex items-center justify-center overflow-hidden">
                  {thumbnails[video.path] ? (
                    <img
                      src={thumbnails[video.path]}
                      alt={getFileName(video.path)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-gray-500 text-xs">
                      <svg className="w-8 h-8 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Loading...
                    </div>
                  )}
                </div>

                {/* File Name */}
                <div className="p-2">
                  <p
                    className={`text-xs font-medium truncate ${
                      video.path === currentVideoPath ? 'text-white' : 'text-gray-300'
                    }`}
                    title={getFileName(video.path)}
                  >
                    {formatFileName(getFileName(video.path))}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoList;
