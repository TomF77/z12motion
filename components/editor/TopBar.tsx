"use client";

import Link from "next/link";
import { useEditorStore } from "@/lib/stores/editorStore";
import { renderVideo } from "@/lib/agents/agent-client";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Download,
  FolderOpen,
  Save,
  Settings,
  LayoutGrid,
} from "lucide-react";
import { framesToTimecode } from "@/lib/utils/time";

const STORAGE_KEY = "hyperedit_project";

export function TopBar() {
  const projectName = useEditorStore((s) => s.projectName);
  const setProjectName = useEditorStore((s) => s.setProjectName);
  const isPlaying = useEditorStore((s) => s.timeline.isPlaying);
  const togglePlayback = useEditorStore((s) => s.togglePlayback);
  const playhead = useEditorStore((s) => s.timeline.playhead);
  const duration = useEditorStore((s) => s.timeline.duration);
  const fps = useEditorStore((s) => s.timeline.fps);
  const setPlayhead = useEditorStore((s) => s.setPlayhead);
  const isRendering = useEditorStore((s) => s.isRendering);
  const renderProgress = useEditorStore((s) => s.renderProgress);

  const setIsRendering = useEditorStore((s) => s.setIsRendering);
  const setRenderProgress = useEditorStore((s) => s.setRenderProgress);
  const timeline = useEditorStore((s) => s.timeline);
  const assets = useEditorStore((s) => s.assets);
  const width = useEditorStore((s) => s.width);
  const height = useEditorStore((s) => s.height);

  // Save project to localStorage
  const handleSave = () => {
    const projectData = {
      projectName,
      timeline,
      assets,
      width,
      height,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projectData));
    alert(`Project "${projectName}" saved!`);
  };

  // Load project from localStorage
  const handleOpen = () => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (!savedData) {
      alert("No saved project found.");
      return;
    }

    if (!confirm("This will replace your current project. Continue?")) return;

    try {
      const projectData = JSON.parse(savedData);
      // Reset and reload the store - using window reload for simplicity
      localStorage.setItem(STORAGE_KEY + "_load", savedData);
      window.location.reload();
    } catch (e) {
      alert("Failed to load project. Data may be corrupted.");
    }
  };

  // Settings dialog (simple alert for now)
  const handleSettings = () => {
    alert(
      `Project Settings:\n\n` +
      `Resolution: ${width}x${height}\n` +
      `FPS: ${fps}\n` +
      `Duration: ${duration} frames (${(duration / fps).toFixed(1)}s)\n\n` +
      `(Settings editor coming soon)`
    );
  };

  const handleExport = async () => {
    if (isRendering) return;

    setIsRendering(true);
    setRenderProgress(0);

    try {
      // Simulate progress updates (real implementation would use SSE or polling)
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress = Math.min(progress + 0.1, 0.9);
        setRenderProgress(progress);
      }, 500);

      const result = await renderVideo({
        compositionId: "DynamicComposition",
        inputProps: {
          tracks: timeline.tracks,
          assets,
          width,
          height,
          fps: timeline.fps,
        },
      });

      clearInterval(progressInterval);
      setRenderProgress(1);

      // Trigger download
      if (result.output) {
        const link = document.createElement("a");
        link.href = result.output;
        link.download = result.filename || "hyperedit-export.mp4";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error("Export failed:", error);
      alert(`Export failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    } finally {
      setIsRendering(false);
      setRenderProgress(0);
    }
  };

  return (
    <div className="h-12 bg-editor-surface border-b border-editor-border flex items-center px-4 gap-4">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <span className="text-accent-primary font-bold text-lg">HyperEdit</span>
      </div>

      {/* Project name (editable) */}
      <div className="flex items-center gap-2 px-3">
        <input
          type="text"
          value={projectName}
          onChange={(e) => setProjectName(e.target.value)}
          className="bg-transparent border-none text-sm text-gray-300 focus:outline-none focus:text-white hover:text-white transition-colors"
        />
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Playback controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => setPlayhead(0)}
          className="p-2 hover:bg-editor-hover rounded transition-colors"
          title="Go to start"
        >
          <SkipBack className="w-4 h-4" />
        </button>

        <button
          onClick={togglePlayback}
          className="p-2 hover:bg-editor-hover rounded transition-colors bg-accent-primary/20"
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 text-accent-primary" />
          ) : (
            <Play className="w-5 h-5 text-accent-primary" />
          )}
        </button>

        <button
          onClick={() => setPlayhead(duration)}
          className="p-2 hover:bg-editor-hover rounded transition-colors"
          title="Go to end"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      {/* Timecode display */}
      <div className="font-mono text-sm text-gray-400 px-3">
        <span className="text-white">{framesToTimecode(playhead, fps)}</span>
        <span className="mx-1">/</span>
        <span>{framesToTimecode(duration, fps)}</span>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Action buttons */}
      <div className="flex items-center gap-2">
        <Link
          href="/templates"
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-editor-hover rounded transition-colors"
          title="Template Gallery"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Templates</span>
        </Link>

        <div className="w-px h-5 bg-editor-border" />

        <button
          onClick={handleOpen}
          className="p-2 hover:bg-editor-hover rounded transition-colors"
          title="Open project"
        >
          <FolderOpen className="w-4 h-4" />
        </button>

        <button
          onClick={handleSave}
          className="p-2 hover:bg-editor-hover rounded transition-colors"
          title="Save project"
        >
          <Save className="w-4 h-4" />
        </button>

        <button
          onClick={handleSettings}
          className="p-2 hover:bg-editor-hover rounded transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Export button */}
        <button
          onClick={handleExport}
          disabled={isRendering}
          className="flex items-center gap-2 px-4 py-2 bg-accent-primary text-black font-medium rounded hover:bg-accent-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isRendering ? (
            <>
              <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full spinner" />
              <span>{Math.round(renderProgress * 100)}%</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Export</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
