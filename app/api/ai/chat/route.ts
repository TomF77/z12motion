import { NextRequest, NextResponse } from "next/server";

// Simple chat endpoint that handles general messages
// In production, this would route to an LLM for intelligent responses

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, agent = "director" } = body;

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    // For now, provide helpful guidance based on the agent
    let response: string;

    switch (agent) {
      case "director":
        response = `I can help with audio processing tasks:

- **Transcribe**: Upload an audio/video file, then I can transcribe the speech
- **Remove Silence**: I can detect and mark silent sections for removal
- **Auto-Cut**: I can suggest cut points based on speech pauses

To use these features, first upload a media file to the timeline, then use the quick action buttons above.`;
        break;

      case "picasso":
        response = `I can generate images from text descriptions!

Try describing what you want:
- "A cosmic nebula background with stars"
- "An abstract colorful geometric pattern"
- "A glowing zodiac symbol on dark background"

Just type your description and I'll create an image you can add to your timeline.`;
        break;

      case "dicaprio":
        response = `I can animate static images to create video!

To animate an image:
1. First generate or upload an image
2. Add it to the timeline
3. Use the "Animate Image" quick action

I'll add subtle motion and life to your still images.`;
        break;

      default:
        response = "I'm here to help with your video editing. What would you like to do?";
    }

    return NextResponse.json({
      message: response,
      agent,
    });
  } catch (error) {
    console.error("[Chat] Error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Chat failed" },
      { status: 500 }
    );
  }
}
