import { NextRequest, NextResponse } from "next/server";
import Replicate from "replicate";
import fs from "fs";
import path from "path";
import https from "https";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

// Default model: Flux Schnell (fast & high quality)
const DEFAULT_MODEL = "black-forest-labs/flux-schnell";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, aspectRatio = "9:16", model = DEFAULT_MODEL } = body;

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    if (!process.env.REPLICATE_API_TOKEN) {
      return NextResponse.json(
        { error: "REPLICATE_API_TOKEN not configured" },
        { status: 500 }
      );
    }

    console.log(`[Picasso] Painting: "${prompt}"...`);

    const input = {
      prompt,
      aspect_ratio: aspectRatio,
      disable_safety_checker: true,
    };

    const output = await replicate.run(model as `${string}/${string}`, { input });

    // Flux returns different formats: stream, URL string, or array of URLs
    let imageUrl: string | null = null;

    if (Array.isArray(output) && output.length > 0) {
      imageUrl = output[0];
    } else if (typeof output === "string") {
      imageUrl = output;
    } else if (output && typeof output === "object") {
      // Handle ReadableStream - collect all chunks
      if (output instanceof ReadableStream || (output as any).getReader) {
        const reader = (output as ReadableStream).getReader();
        const chunks: Uint8Array[] = [];

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) chunks.push(value);
        }

        // Combine chunks into single buffer
        const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
        const combined = new Uint8Array(totalLength);
        let offset = 0;
        for (const chunk of chunks) {
          combined.set(chunk, offset);
          offset += chunk.length;
        }

        // Save directly as the image data
        const filename = `picasso-${Date.now()}.webp`;
        const outputDir = path.join(process.cwd(), "public", "generated");

        if (!fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }

        const filePath = path.join(outputDir, filename);
        fs.writeFileSync(filePath, combined);

        console.log(`[Picasso] Masterpiece saved from stream to: ${filePath}`);

        return NextResponse.json({
          message: "Image generated successfully!",
          output: `/generated/${filename}`,
          type: "image",
          prompt,
        });
      }
    }

    if (!imageUrl || typeof imageUrl !== "string") {
      console.error("[Picasso] Unexpected output format:", typeof output, output);
      return NextResponse.json(
        { error: "Failed to generate image: Unexpected output format" },
        { status: 500 }
      );
    }

    // Save to public/generated folder
    const filename = `picasso-${Date.now()}.webp`;
    const outputDir = path.join(process.cwd(), "public", "generated");

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const filePath = path.join(outputDir, filename);
    await downloadImage(imageUrl as string, filePath);

    console.log(`[Picasso] Masterpiece saved to: ${filePath}`);

    return NextResponse.json({
      message: "Image generated successfully!",
      output: `/generated/${filename}`,
      type: "image",
      prompt,
    });
  } catch (error) {
    console.error("[Picasso] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Image generation failed" },
      { status: 500 }
    );
  }
}

function downloadImage(url: string, filepath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith("https") ? https : require("http");
    protocol.get(url, (res: any) => {
      if (res.statusCode === 200) {
        res
          .pipe(fs.createWriteStream(filepath))
          .on("error", reject)
          .once("close", () => resolve());
      } else if (res.statusCode === 301 || res.statusCode === 302) {
        // Handle redirect
        downloadImage(res.headers.location, filepath).then(resolve).catch(reject);
      } else {
        res.resume();
        reject(new Error(`Request failed with status code: ${res.statusCode}`));
      }
    });
  });
}
