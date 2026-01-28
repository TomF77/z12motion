"use client";

import React, { useEffect, useRef, useCallback, useMemo, useState } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { useEditorStore, usePlayhead, useIsPlaying } from "@/lib/stores/editorStore";
import { DynamicComposition } from "@/remotion/DynamicComposition";
import { ZoomIn, ZoomOut, Maximize2, Minimize2, Bug } from "lucide-react";

export function PreviewPanel() {
  const playerRef = useRef<PlayerRef>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [previewZoom, setPreviewZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const playhead = usePlayhead();
  const isPlaying = useIsPlaying();
  const setPlayhead = useEditorStore((s) => s.setPlayhead);
  const setIsPlaying = useEditorStore((s) => s.setIsPlaying);
  const timeline = useEditorStore((s) => s.timeline);
  const assets = useEditorStore((s) => s.assets);
  const width = useEditorStore((s) => s.width);
  const height = useEditorStore((s) => s.height);
  const fps = useEditorStore((s) => s.fps);
  const addAsset = useEditorStore((s) => s.addAsset);
  const addClip = useEditorStore((s) => s.addClip);

  // Zoom handlers
  const handleZoomIn = () => setPreviewZoom(Math.min(200, previewZoom + 25));
  const handleZoomOut = () => setPreviewZoom(Math.max(25, previewZoom - 25));

  // Fullscreen handler
  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Debug: Load a test video
  const loadTestVideo = () => {
    // Public domain test video
    const testVideoUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

    const assetId = addAsset({
      name: "Test Video (Big Buck Bunny)",
      type: "video",
      url: testVideoUrl,
      durationFrames: 300, // 10 seconds at 30fps
    });

    addClip("v1", {
      assetId,
      startFrame: 0,
      durationFrames: 300,
      inPoint: 0,
      outPoint: 300,
      name: "Test Video",
    });

  };

  // Sync playhead from player to store
  const handleFrameUpdate = useCallback(
    (frame: number) => {
      // Only update if significantly different (to avoid loops)
      if (Math.abs(frame - playhead) > 1) {
        setPlayhead(frame);
      }
    },
    [playhead, setPlayhead]
  );

  // Sync playhead from store to player
  useEffect(() => {
    if (playerRef.current) {
      const currentFrame = playerRef.current.getCurrentFrame();
      if (Math.abs(currentFrame - playhead) > 1) {
        playerRef.current.seekTo(playhead);
      }
    }
  }, [playhead]);

  // Sync play/pause state
  useEffect(() => {
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.play();
      } else {
        playerRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Build composition props from timeline state
  // Using useMemo to ensure stable reference but fresh values
  const compositionProps = useMemo(() => ({
    tracks: timeline.tracks,
    assets,
    width,
    height,
    fps,
  }), [timeline.tracks, assets, width, height, fps]);

  return (
    <div className="flex flex-col h-full bg-editor-bg">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-editor-border">
        <div className="flex items-center gap-2 text-gray-400">
          <span className="text-sm">Preview</span>
          <button
            onClick={loadTestVideo}
            className="flex items-center gap-1 px-2 py-1 text-xs bg-yellow-600 hover:bg-yellow-500 text-black rounded"
            title="Load test video for debugging"
          >
            <Bug className="w-3 h-3" />
            Test Video
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleZoomOut}
            className="p-1.5 hover:bg-editor-hover rounded transition-colors"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs text-gray-400 px-2 w-10 text-center">{previewZoom}%</span>
          <button
            onClick={handleZoomIn}
            className="p-1.5 hover:bg-editor-hover rounded transition-colors"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 hover:bg-editor-hover rounded transition-colors ml-2"
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Player container */}
      <div
        ref={containerRef}
        className="flex-1 flex items-center justify-center p-4 bg-black/50 overflow-auto"
      >
        <div
          className="relative bg-black shadow-2xl transition-transform"
          style={{
            // Apply zoom scaling
            transform: `scale(${previewZoom / 100})`,
            transformOrigin: "center center",
            // For vertical video (1080x1920), calculate height-based dimensions
            width: "auto",
            height: isFullscreen ? "90vh" : "100%",
            maxHeight: isFullscreen ? "90vh" : "calc(100vh - 300px)",
            aspectRatio: `${width}/${height}`,
          }}
        >
          <Player
            ref={playerRef}
            component={DynamicComposition}
            inputProps={compositionProps}
            durationInFrames={timeline.duration}
            fps={fps}
            compositionWidth={width}
            compositionHeight={height}
            style={{
              width: "100%",
              height: "100%",
            }}
            controls
            loop
            autoPlay={false}
            clickToPlay
            acknowledgeRemotionLicense
          />

          {/* Frame indicator overlay */}
          <div className="absolute bottom-2 left-2 bg-black/70 px-2 py-1 rounded text-xs font-mono text-white">
            Frame: {playhead}
          </div>
        </div>
      </div>
    </div>
  );
}
