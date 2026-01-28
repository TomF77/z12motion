"use client";

import { useCallback } from "react";
import { useEditorStore } from "@/lib/stores/editorStore";

interface TimeRulerProps {
  duration: number;
  zoom: number;
  fps: number;
  onPlayheadDragStart: () => void;
}

export function TimeRuler({ duration, zoom, fps, onPlayheadDragStart }: TimeRulerProps) {
  const playhead = useEditorStore((s) => s.timeline.playhead);
  const setPlayhead = useEditorStore((s) => s.setPlayhead);

  // Calculate tick intervals based on zoom
  const secondWidth = fps * zoom;
  const majorTickInterval = secondWidth > 50 ? 1 : secondWidth > 20 ? 5 : 10;
  const minorTicksPerMajor = secondWidth > 50 ? 4 : 2;

  const totalSeconds = Math.ceil(duration / fps);
  const ticks: { second: number; isMajor: boolean }[] = [];

  for (let s = 0; s <= totalSeconds; s++) {
    const isMajor = s % majorTickInterval === 0;
    ticks.push({ second: s, isMajor });

    // Add minor ticks
    if (isMajor && s < totalSeconds) {
      for (let m = 1; m < minorTicksPerMajor; m++) {
        const minorSecond = s + (m * majorTickInterval) / minorTicksPerMajor;
        if (minorSecond <= totalSeconds) {
          ticks.push({ second: minorSecond, isMajor: false });
        }
      }
    }
  }

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const frame = Math.round(x / zoom);
      setPlayhead(Math.max(0, Math.min(frame, duration)));
    },
    [zoom, duration, setPlayhead]
  );

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div
      className="h-6 bg-editor-surface border-b border-editor-border relative cursor-pointer"
      onClick={handleClick}
    >
      {/* Ticks */}
      {ticks.map(({ second, isMajor }) => (
        <div
          key={second}
          className="absolute top-0"
          style={{ left: second * fps * zoom }}
        >
          <div
            className={`w-px ${
              isMajor ? "h-4 bg-gray-500" : "h-2 bg-gray-600"
            }`}
          />
          {isMajor && (
            <span className="absolute top-3 left-0.5 text-[10px] text-gray-400 font-mono select-none">
              {formatTime(second)}
            </span>
          )}
        </div>
      ))}

      {/* Playhead indicator */}
      <div
        className="absolute top-0 cursor-grab active:cursor-grabbing"
        style={{ left: playhead * zoom - 6 }}
        onMouseDown={(e) => {
          e.stopPropagation();
          onPlayheadDragStart();
        }}
      >
        {/* Triangle head */}
        <div className="w-3 h-3 bg-accent-primary" style={{
          clipPath: "polygon(50% 100%, 0 0, 100% 0)"
        }} />
        {/* Stem */}
        <div className="w-px h-3 bg-accent-primary mx-auto" />
      </div>
    </div>
  );
}
