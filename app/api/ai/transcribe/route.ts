import { NextRequest, NextResponse } from "next/server";
import Replicate from "replicate";
import fs from "fs";
import path from "path";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

// Model: OpenAI Whisper (via Replicate)
const WHISPER_MODEL = "openai/whisper:4d50797290df275329f202e48c76360b3f22b08d2f21ed2209ef28ac651ea130";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { audioPath, audioUrl, model = "large-v3" } = body;

    if (!audioPath && !audioUrl) {
      return NextResponse.json(
        { error: "audioPath or audioUrl is required" },
        { status: 400 }
      );
    }

    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json(
        { error: "REPLICATE_API_TOKEN not configured" },
        { status: 500 }
      );
    }

    console.log(`[Director] Listening to: ${audioPath || audioUrl}...`);

    let input: Record<string, any>;

    if (audioPath) {
      // Read local file
      const absolutePath = path.join(process.cwd(), "public", audioPath);
      if (!fs.existsSync(absolutePath)) {
        return NextResponse.json(
          { error: `Audio file not found: ${audioPath}` },
          { status: 404 }
        );
      }
      const audioBuffer = fs.readFileSync(absolutePath);

      input = {
        audio: audioBuffer,
        model,
        timestamp: "word",
        translate: false,
      };
    } else {
      input = {
        audio: audioUrl,
        model,
        timestamp: "word",
        translate: false,
      };
    }

    const output = await replicate.run(WHISPER_MODEL as `${string}/${string}:${string}`, { input });

    if (!output) {
      return NextResponse.json(
        { error: "Transcription failed: No output" },
        { status: 500 }
      );
    }

    // Save transcription to file
    const filename = `transcription-${Date.now()}.json`;
    const outputDir = path.join(process.cwd(), "public", "generated");

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputPath = path.join(outputDir, filename);
    fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));

    console.log(`[Director] Script written to: ${outputPath}`);

    // Extract text for display
    const transcription = (output as any).text || JSON.stringify(output);

    return NextResponse.json({
      message: "Transcription complete!",
      output: `/generated/${filename}`,
      type: "json",
      transcription,
      segments: (output as any).segments || [],
    });
  } catch (error) {
    console.error("[Director] Transcription error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Transcription failed" },
      { status: 500 }
    );
  }
}
