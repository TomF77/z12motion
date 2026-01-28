/**
 * Client-side API wrapper for AI agents
 */

export interface GenerateImageOptions {
  prompt: string;
  aspectRatio?: "1:1" | "16:9" | "9:16";
  model?: string;
}

export interface AnimateImageOptions {
  imagePath?: string;
  imageUrl?: string;
  motionBucketId?: number;
}

export interface TranscribeOptions {
  audioPath?: string;
  audioUrl?: string;
  model?: string;
}

export interface DetectSilenceOptions {
  audioPath: string;
  threshold?: number;
  minSilenceDuration?: number;
}

export interface RenderOptions {
  compositionId?: string;
  inputProps?: Record<string, unknown>;
  outputFormat?: "mp4" | "webm";
  codec?: "h264" | "h265" | "vp8" | "vp9";
}

/**
 * Picasso Agent - Image Generation
 */
export async function generateImage(options: GenerateImageOptions) {
  const response = await fetch("/api/ai/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Image generation failed");
  }

  return response.json();
}

/**
 * DiCaprio Agent - Image to Video
 */
export async function animateImage(options: AnimateImageOptions) {
  const response = await fetch("/api/ai/animate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Animation failed");
  }

  return response.json();
}

/**
 * Director Agent - Transcription
 */
export async function transcribeAudio(options: TranscribeOptions) {
  const response = await fetch("/api/ai/transcribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Transcription failed");
  }

  return response.json();
}

/**
 * Director Agent - Silence Detection
 */
export async function detectSilence(options: DetectSilenceOptions) {
  const response = await fetch("/api/ai/silence", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Silence detection failed");
  }

  return response.json();
}

/**
 * Render video
 */
export async function renderVideo(options: RenderOptions) {
  const response = await fetch("/api/render", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Render failed");
  }

  return response.json();
}

/**
 * Upload file
 */
export async function uploadFile(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Upload failed");
  }

  return response.json();
}

/**
 * Get available compositions
 */
export async function getCompositions() {
  const response = await fetch("/api/compositions");

  if (!response.ok) {
    throw new Error("Failed to fetch compositions");
  }

  return response.json();
}
