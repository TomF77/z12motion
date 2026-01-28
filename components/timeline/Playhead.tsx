"use client";

interface PlayheadProps {
  frame: number;
  zoom: number;
  height: number;
  onDragStart: () => void;
}

export function Playhead({ frame, zoom, height, onDragStart }: PlayheadProps) {
  const left = frame * zoom;

  return (
    <div
      className="absolute top-0 z-20 pointer-events-auto"
      style={{ left, height }}
    >
      {/* Playhead line */}
      <div className="w-px h-full bg-accent-primary shadow-[0_0_8px_rgba(95,211,188,0.5)]" />

      {/* Playhead handle (in ruler area - handled by TimeRuler) */}
    </div>
  );
}
