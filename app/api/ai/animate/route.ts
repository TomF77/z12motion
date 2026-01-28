import { NextRequest, NextResponse } from "next/server";
import Replicate from "replicate";
import fs from "fs";
import path from "path";
import https from "https";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

// Model: Stable Video Diffusion
const IMG2VIDEO_MODEL = "stability-ai/stable-video-diffusion:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imagePath, imageUrl, motionBucketId = 127 } = body;

    if (!imagePath && !imageUrl) {
      return NextResponse.json(
        { error: "imagePath or imageUrl is required" },
        { status: 400 }
      );
    }

    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json(
        { error: "REPLICATE_API_TOKEN not configured" },
        { status: 500 }
      );
    }

    console.log(`[DiCaprio] Rolling camera on: ${imagePath || imageUrl}...`);

    let input: Record<string, any>;

    if (imagePath) {
      // Read local file
      const absolutePath = path.join(process.cwd(), "public", imagePath);
      if (!fs.existsSync(absolutePath)) {
        return NextResponse.json(
          { error: `Image file not found: ${imagePath}` },
          { status: 404 }
        );
      }
      const imageBuffer = fs.readFileSync(absolutePath);

      input = {
        input_image: imageBuffer,
        video_length: "25_frames_with_svd_xt",
        sizing_strategy: "maintain_aspect_ratio",
        motion_bucket_id: motionBucketId,
        frames_per_second: 6,
      };
    } else {
      // Use URL directly
      input = {
        input_image: imageUrl,
        video_length: "25_frames_with_svd_xt",
        sizing_strategy: "maintain_aspect_ratio",
        motion_bucket_id: motionBucketId,
        frames_per_second: 6,
      };
    }

    const output = await replicate.run(IMG2VIDEO_MODEL as `${string}/${string}:${string}`, { input });

    const videoUrl = output as string;

    if (!videoUrl) {
      return NextResponse.json(
        { error: "Cut! No video generated." },
        { status: 500 }
      );
    }

    // Save to public/generated folder
    const filename = `dicaprio-${Date.now()}.mp4`;
    const outputDir = path.join(process.cwd(), "public", "generated");

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const filePath = path.join(outputDir, filename);
    await downloadVideo(videoUrl, filePath);

    console.log(`[DiCaprio] Scene wrapped. Saved to: ${filePath}`);

    return NextResponse.json({
      message: "Video generated successfully!",
      output: `/generated/${filename}`,
      type: "video",
    });
  } catch (error) {
    console.error("[DiCaprio] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Video generation failed" },
      { status: 500 }
    );
  }
}

function downloadVideo(url: string, filepath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith("https") ? https : require("http");
    protocol.get(url, (res: any) => {
      if (res.statusCode === 200) {
        res
          .pipe(fs.createWriteStream(filepath))
          .on("error", reject)
          .once("close", () => resolve());
      } else if (res.statusCode === 301 || res.statusCode === 302) {
        downloadVideo(res.headers.location, filepath).then(resolve).catch(reject);
      } else {
        res.resume();
        reject(new Error(`Request failed with status code: ${res.statusCode}`));
      }
    });
  });
}
