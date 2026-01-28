import { NextRequest, NextResponse } from "next/server";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "path";
import fs from "fs";

// Note: This is a simplified render endpoint
// In production, you'd want to use a job queue and background processing
// for long-running renders

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      compositionId = "DynamicComposition",
      inputProps,
      outputFormat = "mp4",
      codec = "h264",
    } = body;

    console.log(`[Render] Starting render for composition: ${compositionId}`);

    // Ensure output directory exists
    const outputDir = path.join(process.cwd(), "public", "renders");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputFilename = `render-${Date.now()}.${outputFormat}`;
    const outputPath = path.join(outputDir, outputFilename);

    // Bundle the Remotion project
    // In a real implementation, you'd prebundle or use a Lambda render
    const bundleLocation = await bundle({
      entryPoint: path.join(process.cwd(), "remotion", "index.ts"),
      webpackOverride: (config) => config,
    });

    // Get composition
    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: compositionId,
      inputProps,
    });

    // Render
    await renderMedia({
      composition,
      serveUrl: bundleLocation,
      codec: codec as "h264" | "h265" | "vp8" | "vp9",
      outputLocation: outputPath,
      inputProps,
      onProgress: ({ progress }) => {
        console.log(`[Render] Progress: ${Math.round(progress * 100)}%`);
      },
    });

    console.log(`[Render] Complete! Output: ${outputPath}`);

    return NextResponse.json({
      success: true,
      message: "Render complete!",
      output: `/renders/${outputFilename}`,
      filename: outputFilename,
    });
  } catch (error) {
    console.error("[Render] Error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Render failed",
        details: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}

// For getting render status (could be extended for job queue)
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const jobId = searchParams.get("jobId");

  if (!jobId) {
    // List all renders
    const outputDir = path.join(process.cwd(), "public", "renders");
    if (!fs.existsSync(outputDir)) {
      return NextResponse.json({ renders: [] });
    }

    const files = fs.readdirSync(outputDir);
    const renders = files.map((file) => ({
      filename: file,
      url: `/renders/${file}`,
      createdAt: fs.statSync(path.join(outputDir, file)).birthtime,
    }));

    return NextResponse.json({ renders });
  }

  // Return status for specific job (placeholder for job queue implementation)
  return NextResponse.json({
    jobId,
    status: "unknown",
    message: "Job queue not implemented",
  });
}
