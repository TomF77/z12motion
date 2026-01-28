"use client";

import { useState, useCallback, useRef } from "react";
import { useEditorStore, useAssets } from "@/lib/stores/editorStore";
import type { Track, Clip as ClipType } from "@/lib/stores/types";
import { Film, Music, Image, GripVertical } from "lucide-react";

interface ClipProps {
  clip: ClipType;
  track: Track;
  zoom: number;
}

export function Clip({ clip, track, zoom }: ClipProps) {
  const assets = useAssets();
  const updateClip = useEditorStore((s) => s.updateClip);
  const selectClip = useEditorStore((s) => s.selectClip);
  const selection = useEditorStore((s) => s.timeline.selection);
  const removeClip = useEditorStore((s) => s.removeClip);

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState<"left" | "right" | null>(null);
  const startRef = useRef({ x: 0, frame: 0, duration: 0, inPoint: 0 });

  const asset = assets.find((a) => a.id === clip.assetId);
  const isSelected = selection.clipIds.includes(clip.id);

  const clipWidth = clip.durationFrames * zoom;
  const clipLeft = clip.startFrame * zoom;

  const trackColor =
    track.type === "video"
      ? "bg-track-video1"
      : track.type === "overlay"
      ? "bg-track-video2"
      : "bg-track-audio1";

  const getIcon = () => {
    if (!asset) return null;
    switch (asset.type) {
      case "video":
        return <Film className="w-3 h-3" />;
      case "audio":
        return <Music className="w-3 h-3" />;
      case "image":
        return <Image className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      if (track.locked) {
        e.preventDefault();
        return;
      }
      e.dataTransfer.setData("application/clip-id", clip.id);
      setIsDragging(true);
    },
    [clip.id, track.locked]
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      selectClip(clip.id, e.shiftKey);
    },
    [clip.id, selectClip]
  );

  const handleResizeStart = useCallback(
    (e: React.MouseEvent, side: "left" | "right") => {
      e.stopPropagation();
      e.preventDefault();
      if (track.locked) return;

      setIsResizing(side);
      startRef.current = {
        x: e.clientX,
        frame: clip.startFrame,
        duration: clip.durationFrames,
        inPoint: clip.inPoint,
      };

      const handleMouseMove = (e: MouseEvent) => {
        const delta = e.clientX - startRef.current.x;
        const frameDelta = Math.round(delta / zoom);

        if (side === "left") {
          const newStart = Math.max(0, startRef.current.frame + frameDelta);
          const frameShift = newStart - startRef.current.frame;
          const newDuration = startRef.current.duration - frameShift;
          // Ensure inPoint stays >= 0
          const newInPoint = Math.max(0, startRef.current.inPoint + frameShift);

          if (newDuration > 10) {
            updateClip(clip.id, {
              startFrame: newStart,
              durationFrames: newDuration,
              inPoint: newInPoint,
            });
          }
        } else {
          const newDuration = Math.max(10, startRef.current.duration + frameDelta);
          updateClip(clip.id, {
            durationFrames: newDuration,
            outPoint: startRef.current.inPoint + newDuration,
          });
        }
      };

      const handleMouseUp = () => {
        setIsResizing(null);
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
      };

      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    },
    [clip, track.locked, zoom, updateClip]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        removeClip(clip.id);
      }
    },
    [clip.id, removeClip]
  );

  return (
    <div
      className={`absolute top-1 bottom-1 rounded overflow-hidden cursor-pointer transition-shadow ${trackColor} ${
        isDragging ? "opacity-50" : ""
      } ${isSelected ? "ring-2 ring-white shadow-lg" : "hover:brightness-110"}`}
      style={{
        left: clipLeft,
        width: clipWidth,
        minWidth: 20,
      }}
      draggable={!track.locked}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Left resize handle */}
      <div
        className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/30 z-10"
        onMouseDown={(e) => handleResizeStart(e, "left")}
      />

      {/* Clip content */}
      <div className="h-full flex items-center gap-1 px-2 overflow-hidden">
        {/* Thumbnail/waveform placeholder */}
        {asset?.type === "image" && asset.url && (
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `url(${asset.url})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        )}

        {/* Icon and name */}
        <div className="relative flex items-center gap-1 z-10">
          <span className="text-white/70">{getIcon()}</span>
          <span className="text-xs text-white font-medium truncate">
            {clip.name}
          </span>
        </div>
      </div>

      {/* Right resize handle */}
      <div
        className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-white/30 z-10"
        onMouseDown={(e) => handleResizeStart(e, "right")}
      />

      {/* Duration indicator */}
      <div className="absolute bottom-0 right-1 text-[10px] text-white/60 font-mono">
        {Math.round(clip.durationFrames / 30)}s
      </div>
    </div>
  );
}
