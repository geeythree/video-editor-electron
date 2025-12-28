import React, { useEffect, useState } from 'react';

const { ipcRenderer } = window.require('electron');

const Filmstrip = ({ currentVideoPath, onVideoSelect }) => {
  const [videos, setVideos] = useState([]);
  const [thumbnails, setThumbnails] = useState({});

  useEffect(() => {
    if (currentVideoPath) {
      loadFolderVideos(currentVideoPath);
    }
  }, [currentVideoPath]);

  const loadFolderVideos = async (videoPath) => {
    try {
      const folderVideos = await ipcRenderer.invoke('get-folder-videos', videoPath);
      setVideos(folderVideos);

      // Generate thumbnails for each video
      folderVideos.forEach(async (video) => {
        const thumbnail = await ipcRenderer.invoke('get-thumbnail', video.path);
        setThumbnails((prev) => ({ ...prev, [video.path]: thumbnail }));
      });
    } catch (error) {
      console.error('Error loading folder videos:', error);
    }
  };

  const getFileName = (path) => {
    return path.split('/').pop();
  };

  return (
    <div className="h-32 bg-gray-800/50 backdrop-blur-sm border-t border-gray-700 flex items-center gap-3 overflow-x-auto px-4 py-2">
      {videos.map((video) => (
        <div
          key={video.path}
          onClick={() => onVideoSelect(video.path)}
          className={`flex-shrink-0 cursor-pointer group ${
            video.path === currentVideoPath ? 'ring-2 ring-blue-500' : ''
          }`}
        >
          <div className="relative">
            {/* Thumbnail */}
            <div className="w-36 h-20 bg-gray-700 rounded-lg overflow-hidden border-2 border-transparent group-hover:border-blue-400 transition-colors">
              {thumbnails[video.path] ? (
                <img
                  src={thumbnails[video.path]}
                  alt={getFileName(video.path)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">
                  Loading...
                </div>
              )}
            </div>
            {/* File name */}
            <p className="text-xs text-gray-300 mt-1 truncate w-36 text-center">
              {getFileName(video.path)}
            </p>
          </div>
        </div>
      ))}

      {videos.length === 0 && (
        <div className="flex-1 flex items-center justify-center text-gray-500 text-sm">
          No other videos in this folder
        </div>
      )}
    </div>
  );
};

export default Filmstrip;
