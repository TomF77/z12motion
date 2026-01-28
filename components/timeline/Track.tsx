"use client";

import { useCallback } from "react";
import { useEditorStore, useAssets } from "@/lib/stores/editorStore";
import { Clip } from "./Clip";
import type { Track as TrackType, Clip as ClipType } from "@/lib/stores/types";

interface TrackProps {
  track: TrackType;
  zoom: number;
  timelineWidth: number;
}

export function Track({ track, zoom, timelineWidth }: TrackProps) {
  const assets = useAssets();
  const addClip = useEditorStore((s) => s.addClip);
  const moveClip = useEditorStore((s) => s.moveClip);

  const trackColor =
    track.type === "video"
      ? "border-track-video1/30"
      : track.type === "overlay"
      ? "border-track-video2/30"
      : "border-track-audio1/30";

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();

      // Handle asset drop from asset panel
      const assetId = e.dataTransfer.getData("application/asset-id");
      if (assetId) {
        const asset = assets.find((a) => a.id === assetId);
        if (!asset) return;

        // Check if asset type matches track type
        const isCompatible =
          (track.type === "audio" && asset.type === "audio") ||
          (track.type !== "audio" && asset.type !== "audio");

        if (!isCompatible) return;

        // Calculate drop position
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const startFrame = Math.round(x / zoom);

        addClip(track.id, {
          assetId,
          startFrame,
          durationFrames: asset.durationFrames || 150,
          inPoint: 0,
          outPoint: asset.durationFrames || 150,
          name: asset.name,
        });
        return;
      }

      // Handle clip move from another track
      const clipId = e.dataTransfer.getData("application/clip-id");
      if (clipId) {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const startFrame = Math.round(x / zoom);
        moveClip(clipId, track.id, startFrame);
      }
    },
    [track.id, track.type, assets, zoom, addClip, moveClip]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  return (
    <div
      className={`relative border-b ${trackColor} bg-editor-bg/50`}
      style={{ height: track.height, width: timelineWidth }}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      {/* Grid lines */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Vertical grid lines every second */}
        {Array.from({ length: Math.ceil(timelineWidth / (30 * zoom)) }).map((_, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0 w-px bg-editor-border/30"
            style={{ left: i * 30 * zoom }}
          />
        ))}
      </div>

      {/* Clips */}
      {track.clips.map((clip) => (
        <Clip
          key={clip.id}
          clip={clip}
          track={track}
          zoom={zoom}
        />
      ))}

      {/* Lock overlay */}
      {track.locked && (
        <div className="absolute inset-0 bg-black/30 pointer-events-auto" />
      )}
    </div>
  );
}
