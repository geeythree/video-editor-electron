import React, { useState, useRef, useEffect } from 'react';

const Timeline = ({ duration, currentTime, trimRange, onTrimChange, onSeek }) => {
  const timelineRef = useRef(null);
  const [dragging, setDragging] = useState(null); // 'start', 'end', or 'scrubber'
  const [thumbnails, setThumbnails] = useState([]);

  const toPixels = (time) => {
    if (!timelineRef.current || duration === 0) return 0;
    const width = timelineRef.current.offsetWidth;
    return (time / duration) * width;
  };

  const toTime = (pixels) => {
    if (!timelineRef.current || duration === 0) return 0;
    const width = timelineRef.current.offsetWidth;
    return (pixels / width) * duration;
  };

  const handleMouseDown = (e, type) => {
    e.preventDefault();
    setDragging(type);
  };

  const handleMouseMove = (e) => {
    if (!dragging || !timelineRef.current) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = Math.max(0, Math.min(duration, toTime(x)));

    if (dragging === 'start') {
      onTrimChange({
        ...trimRange,
        start: Math.min(time, trimRange.end - 0.1)
      });
    } else if (dragging === 'end') {
      onTrimChange({
        ...trimRange,
        end: Math.max(time, trimRange.start + 0.1)
      });
    } else if (dragging === 'scrubber') {
      onSeek(time);
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [dragging, trimRange]);

  const handleTimelineClick = (e) => {
    if (dragging) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = toTime(x);
    onSeek(time);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startPx = toPixels(trimRange.start);
  const endPx = toPixels(trimRange.end);
  const scrubberPx = toPixels(currentTime);

  return (
    <div className="space-y-2">
      {/* Time labels */}
      <div className="flex justify-between text-xs text-macos-text-secondary">
        <span>{formatTime(trimRange.start)}</span>
        <span>Duration: {formatTime(trimRange.end - trimRange.start)}</span>
        <span>{formatTime(trimRange.end)}</span>
      </div>

      {/* Timeline */}
      <div
        ref={timelineRef}
        className="timeline relative cursor-pointer"
        onClick={handleTimelineClick}
      >
        {/* Background pattern (simulates thumbnails) */}
        <div className="absolute inset-0 flex">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="flex-1 border-r border-white/10"
              style={{
                background: `linear-gradient(to bottom, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)`
              }}
            />
          ))}
        </div>

        {/* Ghost overlay - LEFT (before trim start) */}
        <div
          className="timeline-ghost"
          style={{
            left: 0,
            width: `${startPx}px`
          }}
        />

        {/* Ghost overlay - RIGHT (after trim end) */}
        <div
          className="timeline-ghost"
          style={{
            left: `${endPx}px`,
            right: 0
          }}
        />

        {/* Trim range highlight */}
        <div
          className="absolute top-0 bottom-0 border-t-2 border-macos-yellow/50"
          style={{
            left: `${startPx}px`,
            width: `${endPx - startPx}px`
          }}
        />

        {/* Start handle (yellow) */}
        <div
          className="timeline-handle"
          style={{ left: `${startPx}px` }}
          onMouseDown={(e) => handleMouseDown(e, 'start')}
        >
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-8 bg-macos-yellow rounded-sm shadow-lg" />
        </div>

        {/* End handle (yellow) */}
        <div
          className="timeline-handle"
          style={{ left: `${endPx}px` }}
          onMouseDown={(e) => handleMouseDown(e, 'end')}
        >
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-8 bg-macos-yellow rounded-sm shadow-lg" />
        </div>

        {/* Playhead scrubber (white) */}
        <div
          className="timeline-scrubber"
          style={{ left: `${scrubberPx}px` }}
          onMouseDown={(e) => handleMouseDown(e, 'scrubber')}
        >
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-white rounded-full shadow-lg" />
          <div className="absolute top-3 bottom-0 left-1/2 transform -translate-x-1/2 w-0.5 bg-white" />
        </div>
      </div>

      {/* Current time indicator */}
      <div className="text-center text-sm text-macos-text-secondary">
        {formatTime(currentTime)} / {formatTime(duration)}
      </div>
    </div>
  );
};

export default Timeline;
