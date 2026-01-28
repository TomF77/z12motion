// Asset types
export interface Asset {
  id: string;
  name: string;
  type: "video" | "audio" | "image" | "template";
  url: string;
  thumbnailUrl?: string;
  durationFrames?: number;
  width?: number;
  height?: number;
  metadata?: Record<string, unknown>;
}

// Timeline types
export interface Clip {
  id: string;
  assetId: string;
  trackId: string;
  startFrame: number;
  durationFrames: number;
  inPoint: number;       // Trim start within asset
  outPoint: number;      // Trim end within asset
  name: string;
  // Visual properties
  opacity?: number;
  scale?: number;
  x?: number;
  y?: number;
  // Audio properties
  volume?: number;
  muted?: boolean;
}

export interface Track {
  id: string;
  type: "video" | "audio" | "overlay";
  name: string;          // "V1", "V2", "A1"
  clips: Clip[];
  muted: boolean;
  locked: boolean;
  height: number;        // Track height in pixels
}

export interface TimelineState {
  tracks: Track[];
  playhead: number;      // Current frame position
  duration: number;      // Total duration in frames
  fps: number;
  zoom: number;          // Pixels per frame
  scrollX: number;       // Horizontal scroll position
  selection: {
    clipIds: string[];
    trackId?: string;
  };
  // Playback state
  isPlaying: boolean;
}

// Editor types
export interface EditorState {
  projectId: string;
  projectName: string;
  // Assets
  assets: Asset[];
  // Timeline
  timeline: TimelineState;
  // Composition settings
  width: number;
  height: number;
  fps: number;
  // UI state
  activePanel: "assets" | "preview" | "chat" | "timeline";
  activeChatAgent: "director" | "picasso" | "dicaprio";
  // Export state
  isRendering: boolean;
  renderProgress: number;
}

// Chat types
export type AgentType = "director" | "picasso" | "dicaprio";

export interface ChatAttachment {
  assetId: string;
  url: string;
  type: "image" | "video" | "audio";
}

export interface ChatAction {
  label: string;
  action: string;
  data?: Record<string, unknown>;
}

export interface ChatMessage {
  id: string;
  agent: AgentType;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  attachments?: ChatAttachment[];
  actions?: ChatAction[];
  status?: "pending" | "complete" | "error";
}

// Template types
export interface TemplateComposition {
  id: string;
  name: string;
  description: string;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
  thumbnailUrl?: string;
  defaultProps?: Record<string, unknown>;
  propsSchema?: Record<string, PropSchema>;
}

export interface PropSchema {
  type: "string" | "number" | "boolean" | "select" | "color";
  label: string;
  default?: unknown;
  options?: { label: string; value: string | number }[];
  min?: number;
  max?: number;
}
