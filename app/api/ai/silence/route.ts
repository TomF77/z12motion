import { NextRequest, NextResponse } from "next/server";
import ffmpeg from "fluent-ffmpeg";
import fs from "fs";
import path from "path";

interface CutSegment {
  start: number;
  end: number;
  duration: number;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { audioPath, threshold = -30, minSilenceDuration = 0.5 } = body;

    if (!audioPath) {
      return NextResponse.json(
        { error: "audioPath is required" },
        { status: 400 }
      );
    }

    const absolutePath = path.join(process.cwd(), "public", audioPath);
    if (!fs.existsSync(absolutePath)) {
      return NextResponse.json(
        { error: `Audio file not found: ${audioPath}` },
        { status: 404 }
      );
    }

    console.log(`[Director] Auditioning audio: ${audioPath}...`);

    const segments = await detectSilence({
      inputPath: absolutePath,
      threshold,
      minSilenceDuration,
    });

    // Save cut list
    const filename = `cut-list-${Date.now()}.json`;
    const outputDir = path.join(process.cwd(), "public", "generated");

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputPath = path.join(outputDir, filename);
    fs.writeFileSync(outputPath, JSON.stringify(segments, null, 2));

    console.log(`[Director] Found ${segments.length} active segments.`);

    return NextResponse.json({
      message: `Found ${segments.length} segments to keep (silence removed)`,
      output: `/generated/${filename}`,
      type: "json",
      segments,
    });
  } catch (error) {
    console.error("[Director] Silence detection error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Silence detection failed" },
      { status: 500 }
    );
  }
}

function detectSilence(options: {
  inputPath: string;
  threshold: number;
  minSilenceDuration: number;
}): Promise<CutSegment[]> {
  return new Promise((resolve, reject) => {
    const { inputPath, threshold, minSilenceDuration } = options;

    const silenceRegex = /silence_(start|end): ([\d.]+)/;
    const silenceEvents: { type: "start" | "end"; time: number }[] = [];

    // Probe duration first
    ffmpeg.ffprobe(inputPath, (err, metadata) => {
      if (err) return reject(err);

      const totalDuration = metadata.format.duration || 0;

      const ffmpegCommand = ffmpeg(inputPath)
        .audioFilters(`silencedetect=n=${threshold}dB:d=${minSilenceDuration}`)
        .format("null")
        .output("-")
        .on("end", () => {
          const keepSegments: CutSegment[] = [];
          let lastSoundStart = 0;

          // If no silence detected, return whole file
          if (silenceEvents.length === 0) {
            return resolve([
              { start: 0, end: totalDuration, duration: totalDuration },
            ]);
          }

          silenceEvents.forEach((event) => {
            if (event.type === "start") {
              // Silence starts here, so sound ENDS here
              if (event.time > lastSoundStart) {
                keepSegments.push({
                  start: lastSoundStart,
                  end: event.time,
                  duration: event.time - lastSoundStart,
                });
              }
            } else if (event.type === "end") {
              // Silence ends here, so sound STARTS here
              lastSoundStart = event.time;
            }
          });

          // Handle tail (if file ends with sound)
          if (lastSoundStart < totalDuration) {
            keepSegments.push({
              start: lastSoundStart,
              end: totalDuration,
              duration: totalDuration - lastSoundStart,
            });
          }

          resolve(keepSegments);
        })
        .on("stderr", (line) => {
          const match = line.match(silenceRegex);
          if (match) {
            silenceEvents.push({
              type: match[1] as "start" | "end",
              time: parseFloat(match[2]),
            });
          }
        })
        .on("error", (err) => {
          reject(new Error(`FFmpeg failed: ${err.message}`));
        });

      ffmpegCommand.run();
    });
  });
}
