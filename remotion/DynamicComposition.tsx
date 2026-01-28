import { AbsoluteFill, Sequence, Audio, Img, Video } from "remotion";
import type { Track, Clip, Asset } from "@/lib/stores/types";
import React from "react";

interface DynamicCompositionProps {
  tracks: Track[];
  assets: Asset[];
  width: number;
  height: number;
  fps: number;
}

export const DynamicComposition: React.FC<DynamicCompositionProps> = ({
  tracks,
  assets,
}) => {
  // Flatten all clips from all tracks
  const allClips: { clip: Clip; asset: Asset; track: Track }[] = [];

  tracks?.forEach((track) => {
    if (track.muted) return;
    track.clips?.forEach((clip) => {
      const asset = assets?.find((a) => a.id === clip.assetId);
      if (asset) {
        allClips.push({ clip, asset, track });
      }
    });
  });

  // Sort by track type for layering (video first, then overlay, then audio)
  allClips.sort((a, b) => {
    const order: Record<string, number> = { video: 0, overlay: 1, audio: 2 };
    return (order[a.track.type] || 0) - (order[b.track.type] || 0);
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      {allClips.length === 0 && (
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: "100%",
          color: "#666",
          fontSize: 16,
        }}>
          Add clips to the timeline to preview
        </div>
      )}
      {allClips.map(({ clip, asset, track }) => (
        <Sequence
          key={clip.id}
          from={Math.max(0, clip.startFrame)}
          durationInFrames={Math.max(1, clip.durationFrames)}
          name={clip.name}
        >
          <ClipRenderer clip={clip} asset={asset} track={track} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

interface ClipRendererProps {
  clip: Clip;
  asset: Asset;
  track: Track;
}

const ClipRenderer: React.FC<ClipRendererProps> = ({ clip, asset, track }) => {
  // Ensure startFrom is never negative (Remotion requirement)
  const startFrom = Math.max(0, Math.round(clip.inPoint || 0));
  const isMuted = clip.muted || track.muted;
  const volume = clip.muted ? 0 : (clip.volume ?? 1);

  const style: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "contain" as const,
    opacity: clip.opacity ?? 1,
  };

  switch (asset.type) {
    case "video":
      return (
        <AbsoluteFill>
          <Video
            src={asset.url}
            startFrom={startFrom}
            muted={isMuted}
            volume={volume}
            style={style}
            crossOrigin="anonymous"
          />
        </AbsoluteFill>
      );

    case "audio":
      return (
        <Audio
          src={asset.url}
          startFrom={startFrom}
          volume={volume}
        />
      );

    case "image":
      return (
        <AbsoluteFill>
          <Img src={asset.url} style={style} />
        </AbsoluteFill>
      );

    default:
      return null;
  }
};
