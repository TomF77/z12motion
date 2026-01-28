"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import { useEditorStore, useTracks, useTimeline } from "@/lib/stores/editorStore";
import { Track } from "./Track";
import { Playhead } from "./Playhead";
import { TimeRuler } from "./TimeRuler";
import {
  ZoomIn,
  ZoomOut,
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
} from "lucide-react";

export function Timeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const tracksRef = useRef<HTMLDivElement>(null);
  const timeline = useTimeline();
  const tracks = useTracks();
  const setZoom = useEditorStore((s) => s.setZoom);
  const setScrollX = useEditorStore((s) => s.setScrollX);
  const setPlayhead = useEditorStore((s) => s.setPlayhead);
  const addTrack = useEditorStore((s) => s.addTrack);
  const deselectAll = useEditorStore((s) => s.deselectAll);

  const [isDraggingPlayhead, setIsDraggingPlayhead] = useState(false);

  const timelineWidth = timeline.duration * timeline.zoom;

  // Handle zoom with mouse wheel
  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.2 : 0.2;
        setZoom(timeline.zoom + delta);
      } else if (e.shiftKey) {
        // Horizontal scroll with shift
        e.preventDefault();
        setScrollX(timeline.scrollX + e.deltaY);
      }
    },
    [timeline.zoom, timeline.scrollX, setZoom, setScrollX]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
      return () => container.removeEventListener("wheel", handleWheel);
    }
  }, [handleWheel]);

  // Handle click on timeline to move playhead
  const handleTimelineClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget || e.target === tracksRef.current) {
        const rect = tracksRef.current?.getBoundingClientRect();
        if (rect) {
          const x = e.clientX - rect.left + timeline.scrollX;
          const frame = Math.round(x / timeline.zoom);
          setPlayhead(Math.max(0, Math.min(frame, timeline.duration)));
        }
        deselectAll();
      }
    },
    [timeline.scrollX, timeline.zoom, timeline.duration, setPlayhead, deselectAll]
  );

  // Handle playhead drag
  const handlePlayheadDragStart = useCallback(() => {
    setIsDraggingPlayhead(true);
  }, []);

  const handlePlayheadDrag = useCallback(
    (e: React.MouseEvent) => {
      if (!isDraggingPlayhead) return;
      const rect = tracksRef.current?.getBoundingClientRect();
      if (rect) {
        const x = e.clientX - rect.left + timeline.scrollX;
        const frame = Math.round(x / timeline.zoom);
        setPlayhead(Math.max(0, Math.min(frame, timeline.duration)));
      }
    },
    [isDraggingPlayhead, timeline.scrollX, timeline.zoom, timeline.duration, setPlayhead]
  );

  const handlePlayheadDragEnd = useCallback(() => {
    setIsDraggingPlayhead(false);
  }, []);

  useEffect(() => {
    if (isDraggingPlayhead) {
      const handleMouseMove = (e: MouseEvent) => {
        const rect = tracksRef.current?.getBoundingClientRect();
        if (rect) {
          const x = e.clientX - rect.left + timeline.scrollX;
          const frame = Math.round(x / timeline.zoom);
          setPlayhead(Math.max(0, Math.min(frame, timeline.duration)));
        }
      };
      const handleMouseUp = () => setIsDraggingPlayhead(false);

      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      return () => {
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDraggingPlayhead, timeline.scrollX, timeline.zoom, timeline.duration, setPlayhead]);

  return (
    <div ref={containerRef} className="flex flex-col h-full select-none">
      {/* Timeline toolbar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-editor-border bg-editor-surface">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Timeline</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom(Math.max(0.1, timeline.zoom - 0.5))}
            className="p-1.5 hover:bg-editor-hover rounded transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs text-gray-400 px-2 min-w-[40px] text-center">
            {Math.round(timeline.zoom * 50)}%
          </span>
          <button
            onClick={() => setZoom(Math.min(10, timeline.zoom + 0.5))}
            className="p-1.5 hover:bg-editor-hover rounded transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>

          <div className="w-px h-4 bg-editor-border mx-2" />

          <button
            onClick={() => addTrack("video")}
            className="flex items-center gap-1 px-2 py-1 text-xs hover:bg-editor-hover rounded transition-colors"
            title="Add video track"
          >
            <Plus className="w-3 h-3" />
            <span>V</span>
          </button>
          <button
            onClick={() => addTrack("audio")}
            className="flex items-center gap-1 px-2 py-1 text-xs hover:bg-editor-hover rounded transition-colors"
            title="Add audio track"
          >
            <Plus className="w-3 h-3" />
            <span>A</span>
          </button>
        </div>
      </div>

      {/* Main timeline area */}
      <div className="flex-1 flex min-h-0">
        {/* Track headers */}
        <div className="w-24 flex-shrink-0 border-r border-editor-border bg-editor-surface">
          {/* Time ruler header spacer */}
          <div className="h-6 border-b border-editor-border" />

          {/* Track labels */}
          {tracks.map((track) => (
            <TrackHeader key={track.id} track={track} />
          ))}
        </div>

        {/* Timeline content */}
        <div
          className="flex-1 overflow-x-auto overflow-y-hidden"
          onScroll={(e) => setScrollX(e.currentTarget.scrollLeft)}
        >
          <div style={{ width: timelineWidth, minWidth: "100%" }}>
            {/* Time ruler */}
            <TimeRuler
              duration={timeline.duration}
              zoom={timeline.zoom}
              fps={timeline.fps}
              onPlayheadDragStart={handlePlayheadDragStart}
            />

            {/* Tracks container */}
            <div
              ref={tracksRef}
              className="relative"
              onClick={handleTimelineClick}
              onMouseMove={handlePlayheadDrag}
            >
              {/* Tracks */}
              {tracks.map((track) => (
                <Track
                  key={track.id}
                  track={track}
                  zoom={timeline.zoom}
                  timelineWidth={timelineWidth}
                />
              ))}

              {/* Playhead */}
              <Playhead
                frame={timeline.playhead}
                zoom={timeline.zoom}
                height={tracks.reduce((sum, t) => sum + t.height, 0)}
                onDragStart={handlePlayheadDragStart}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TrackHeader({ track }: { track: ReturnType<typeof useTracks>[0] }) {
  const setTrackMuted = useEditorStore((s) => s.setTrackMuted);
  const setTrackLocked = useEditorStore((s) => s.setTrackLocked);
  const removeTrack = useEditorStore((s) => s.removeTrack);

  const trackColor =
    track.type === "video"
      ? "bg-track-video1/20 text-track-video1"
      : track.type === "overlay"
      ? "bg-track-video2/20 text-track-video2"
      : "bg-track-audio1/20 text-track-audio1";

  return (
    <div
      className={`flex items-center justify-between px-2 border-b border-editor-border ${trackColor}`}
      style={{ height: track.height }}
    >
      <span className="text-xs font-medium">{track.name}</span>
      <div className="flex items-center gap-0.5">
        <button
          onClick={() => setTrackMuted(track.id, !track.muted)}
          className={`p-1 rounded hover:bg-white/10 ${
            track.muted ? "text-red-400" : "text-gray-400"
          }`}
          title={track.muted ? "Unmute" : "Mute"}
        >
          {track.muted ? (
            <VolumeX className="w-3 h-3" />
          ) : (
            <Volume2 className="w-3 h-3" />
          )}
        </button>
        <button
          onClick={() => setTrackLocked(track.id, !track.locked)}
          className={`p-1 rounded hover:bg-white/10 ${
            track.locked ? "text-yellow-400" : "text-gray-400"
          }`}
          title={track.locked ? "Unlock" : "Lock"}
        >
          {track.locked ? (
            <Lock className="w-3 h-3" />
          ) : (
            <Unlock className="w-3 h-3" />
          )}
        </button>
      </div>
    </div>
  );
}
