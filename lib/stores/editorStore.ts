import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { v4 as uuid } from "uuid";
import type { Asset, Clip, Track, EditorState, AgentType, ChatMessage } from "./types";

// Default tracks
const defaultTracks: Track[] = [
  { id: "v1", type: "video", name: "V1", clips: [], muted: false, locked: false, height: 60 },
  { id: "v2", type: "overlay", name: "V2", clips: [], muted: false, locked: false, height: 60 },
  { id: "a1", type: "audio", name: "A1", clips: [], muted: false, locked: false, height: 40 },
];

const initialState: EditorState = {
  projectId: uuid(),
  projectName: "Untitled Project",
  assets: [],
  timeline: {
    tracks: defaultTracks,
    playhead: 0,
    duration: 900, // 30 seconds at 30fps
    fps: 30,
    zoom: 2,
    scrollX: 0,
    selection: { clipIds: [] },
    isPlaying: false,
  },
  width: 1080,
  height: 1920,
  fps: 30,
  activePanel: "preview",
  activeChatAgent: "director",
  isRendering: false,
  renderProgress: 0,
};

interface EditorActions {
  // Project actions
  setProjectName: (name: string) => void;
  resetProject: () => void;

  // Asset actions
  addAsset: (asset: Omit<Asset, "id">) => string;
  removeAsset: (id: string) => void;
  updateAsset: (id: string, updates: Partial<Asset>) => void;

  // Timeline actions
  setPlayhead: (frame: number) => void;
  setDuration: (frames: number) => void;
  setZoom: (zoom: number) => void;
  setScrollX: (scrollX: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  togglePlayback: () => void;

  // Track actions
  addTrack: (type: "video" | "audio" | "overlay") => string;
  removeTrack: (trackId: string) => void;
  setTrackMuted: (trackId: string, muted: boolean) => void;
  setTrackLocked: (trackId: string, locked: boolean) => void;

  // Clip actions
  addClip: (trackId: string, clip: Omit<Clip, "id" | "trackId">) => string;
  removeClip: (clipId: string) => void;
  updateClip: (clipId: string, updates: Partial<Clip>) => void;
  moveClip: (clipId: string, targetTrackId: string, startFrame: number) => void;

  // Selection actions
  selectClip: (clipId: string, addToSelection?: boolean) => void;
  deselectAll: () => void;

  // UI actions
  setActivePanel: (panel: EditorState["activePanel"]) => void;
  setActiveChatAgent: (agent: AgentType) => void;

  // Render actions
  setIsRendering: (isRendering: boolean) => void;
  setRenderProgress: (progress: number) => void;
}

export const useEditorStore = create<EditorState & EditorActions>()(
  immer((set, get) => ({
    ...initialState,

    // Project actions
    setProjectName: (name) =>
      set((state) => {
        state.projectName = name;
      }),

    resetProject: () => set(initialState),

    // Asset actions
    addAsset: (asset) => {
      const id = uuid();
      set((state) => {
        state.assets.push({ ...asset, id });
      });
      return id;
    },

    removeAsset: (id) =>
      set((state) => {
        state.assets = state.assets.filter((a) => a.id !== id);
        // Also remove clips using this asset
        state.timeline.tracks.forEach((track) => {
          track.clips = track.clips.filter((c) => c.assetId !== id);
        });
      }),

    updateAsset: (id, updates) =>
      set((state) => {
        const asset = state.assets.find((a) => a.id === id);
        if (asset) {
          Object.assign(asset, updates);
        }
      }),

    // Timeline actions
    setPlayhead: (frame) =>
      set((state) => {
        state.timeline.playhead = Math.max(0, Math.min(frame, state.timeline.duration));
      }),

    setDuration: (frames) =>
      set((state) => {
        state.timeline.duration = Math.max(1, frames);
      }),

    setZoom: (zoom) =>
      set((state) => {
        state.timeline.zoom = Math.max(0.1, Math.min(10, zoom));
      }),

    setScrollX: (scrollX) =>
      set((state) => {
        state.timeline.scrollX = Math.max(0, scrollX);
      }),

    setIsPlaying: (isPlaying) =>
      set((state) => {
        state.timeline.isPlaying = isPlaying;
      }),

    togglePlayback: () =>
      set((state) => {
        state.timeline.isPlaying = !state.timeline.isPlaying;
      }),

    // Track actions
    addTrack: (type) => {
      const id = uuid();
      const trackCount = get().timeline.tracks.filter((t) => t.type === type).length + 1;
      const prefix = type === "video" ? "V" : type === "audio" ? "A" : "O";
      set((state) => {
        state.timeline.tracks.push({
          id,
          type,
          name: `${prefix}${trackCount}`,
          clips: [],
          muted: false,
          locked: false,
          height: type === "audio" ? 40 : 60,
        });
      });
      return id;
    },

    removeTrack: (trackId) =>
      set((state) => {
        state.timeline.tracks = state.timeline.tracks.filter((t) => t.id !== trackId);
      }),

    setTrackMuted: (trackId, muted) =>
      set((state) => {
        const track = state.timeline.tracks.find((t) => t.id === trackId);
        if (track) track.muted = muted;
      }),

    setTrackLocked: (trackId, locked) =>
      set((state) => {
        const track = state.timeline.tracks.find((t) => t.id === trackId);
        if (track) track.locked = locked;
      }),

    // Clip actions
    addClip: (trackId, clip) => {
      const id = uuid();
      set((state) => {
        const track = state.timeline.tracks.find((t) => t.id === trackId);
        if (track) {
          track.clips.push({ ...clip, id, trackId });
          // Update timeline duration if clip extends beyond
          const clipEnd = clip.startFrame + clip.durationFrames;
          if (clipEnd > state.timeline.duration) {
            state.timeline.duration = clipEnd + 300; // Add buffer
          }
        }
      });
      return id;
    },

    removeClip: (clipId) =>
      set((state) => {
        state.timeline.tracks.forEach((track) => {
          track.clips = track.clips.filter((c) => c.id !== clipId);
        });
        state.timeline.selection.clipIds = state.timeline.selection.clipIds.filter(
          (id) => id !== clipId
        );
      }),

    updateClip: (clipId, updates) =>
      set((state) => {
        state.timeline.tracks.forEach((track) => {
          const clip = track.clips.find((c) => c.id === clipId);
          if (clip) {
            Object.assign(clip, updates);
          }
        });
      }),

    moveClip: (clipId, targetTrackId, startFrame) =>
      set((state) => {
        let movedClip: Clip | null = null;

        // Find and remove clip from current track
        state.timeline.tracks.forEach((track) => {
          const clipIndex = track.clips.findIndex((c) => c.id === clipId);
          if (clipIndex !== -1) {
            movedClip = { ...track.clips[clipIndex] };
            track.clips.splice(clipIndex, 1);
          }
        });

        // Add clip to target track
        if (movedClip) {
          const targetTrack = state.timeline.tracks.find((t) => t.id === targetTrackId);
          if (targetTrack) {
            movedClip.trackId = targetTrackId;
            movedClip.startFrame = Math.max(0, startFrame);
            targetTrack.clips.push(movedClip);
          }
        }
      }),

    // Selection actions
    selectClip: (clipId, addToSelection = false) =>
      set((state) => {
        if (addToSelection) {
          if (!state.timeline.selection.clipIds.includes(clipId)) {
            state.timeline.selection.clipIds.push(clipId);
          }
        } else {
          state.timeline.selection.clipIds = [clipId];
        }
      }),

    deselectAll: () =>
      set((state) => {
        state.timeline.selection.clipIds = [];
        state.timeline.selection.trackId = undefined;
      }),

    // UI actions
    setActivePanel: (panel) =>
      set((state) => {
        state.activePanel = panel;
      }),

    setActiveChatAgent: (agent) =>
      set((state) => {
        state.activeChatAgent = agent;
      }),

    // Render actions
    setIsRendering: (isRendering) =>
      set((state) => {
        state.isRendering = isRendering;
      }),

    setRenderProgress: (progress) =>
      set((state) => {
        state.renderProgress = progress;
      }),
  }))
);

// Selector hooks for common patterns
export const useTimeline = () => useEditorStore((state) => state.timeline);
export const useAssets = () => useEditorStore((state) => state.assets);
export const useTracks = () => useEditorStore((state) => state.timeline.tracks);
export const usePlayhead = () => useEditorStore((state) => state.timeline.playhead);
export const useIsPlaying = () => useEditorStore((state) => state.timeline.isPlaying);
