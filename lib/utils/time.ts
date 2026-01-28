/**
 * Convert frames to timecode string (HH:MM:SS:FF)
 */
export function framesToTimecode(frames: number, fps: number = 30): string {
  const totalSeconds = Math.floor(frames / fps);
  const remainingFrames = frames % fps;

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(remainingFrames)}`;
}

/**
 * Convert timecode string to frames
 */
export function timecodeToFrames(timecode: string, fps: number = 30): number {
  const parts = timecode.split(":").map(Number);
  if (parts.length !== 4) return 0;

  const [hours, minutes, seconds, frames] = parts;
  return (hours * 3600 + minutes * 60 + seconds) * fps + frames;
}

/**
 * Convert seconds to frames
 */
export function secondsToFrames(seconds: number, fps: number = 30): number {
  return Math.round(seconds * fps);
}

/**
 * Convert frames to seconds
 */
export function framesToSeconds(frames: number, fps: number = 30): number {
  return frames / fps;
}

/**
 * Format duration for display (MM:SS)
 */
export function formatDuration(frames: number, fps: number = 30): string {
  const totalSeconds = Math.floor(frames / fps);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${pad(seconds)}`;
}

function pad(num: number, length: number = 2): string {
  return num.toString().padStart(length, "0");
}
