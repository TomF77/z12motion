"use client";

import { useChatStore } from "@/lib/stores/chatStore";
import type { AgentType } from "@/lib/stores/types";
import { Sparkles, Mic, Scissors, Wand2, Film, Palette } from "lucide-react";

interface QuickActionsProps {
  agent: AgentType;
}

const quickActions: Record<AgentType, { label: string; prompt: string; icon: React.ReactNode }[]> = {
  director: [
    { label: "Transcribe", prompt: "Transcribe the selected audio clip", icon: <Mic className="w-3 h-3" /> },
    { label: "Remove Silence", prompt: "Detect and remove silence from the audio", icon: <Scissors className="w-3 h-3" /> },
    { label: "Auto-Cut", prompt: "Automatically cut based on speech pauses", icon: <Wand2 className="w-3 h-3" /> },
  ],
  picasso: [
    { label: "Cosmic BG", prompt: "Generate a cosmic nebula background with stars and galaxies, 9:16 aspect ratio", icon: <Sparkles className="w-3 h-3" /> },
    { label: "Abstract Art", prompt: "Generate an abstract colorful art piece, 9:16 aspect ratio", icon: <Palette className="w-3 h-3" /> },
    { label: "Zodiac Symbol", prompt: "Generate a glowing zodiac symbol on dark background, 9:16 aspect ratio", icon: <Sparkles className="w-3 h-3" /> },
    { label: "Custom...", prompt: "", icon: <Wand2 className="w-3 h-3" /> },
  ],
  dicaprio: [
    { label: "Animate Image", prompt: "Animate the selected image with gentle motion", icon: <Film className="w-3 h-3" /> },
    { label: "Add Motion", prompt: "Add subtle camera movement to the image", icon: <Wand2 className="w-3 h-3" /> },
    { label: "Ken Burns", prompt: "Apply Ken Burns effect (slow zoom and pan)", icon: <Film className="w-3 h-3" /> },
  ],
};

export function QuickActions({ agent }: QuickActionsProps) {
  const addMessage = useChatStore((s) => s.addMessage);
  const setLoading = useChatStore((s) => s.setLoading);

  const handleQuickAction = async (prompt: string) => {
    if (!prompt) return; // Custom action opens input

    // Add user message
    addMessage(agent, {
      agent,
      role: "user",
      content: prompt,
    });

    // Simulate processing (in real implementation, this would call the API)
    setLoading(agent, true);

    try {
      // Call the appropriate API endpoint
      const endpoint = getEndpoint(agent);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error("Failed to process request");
      }

      const data = await response.json();

      // Add assistant response
      addMessage(agent, {
        agent,
        role: "assistant",
        content: data.message || "Here's what I generated:",
        attachments: data.output ? [{
          assetId: data.assetId || "",
          url: data.output,
          type: data.type || "image",
        }] : undefined,
      });
    } catch (error) {
      addMessage(agent, {
        agent,
        role: "assistant",
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : "Unknown error"}`,
        status: "error",
      });
    } finally {
      setLoading(agent, false);
    }
  };

  const actions = quickActions[agent];

  return (
    <div className="px-3 py-2 border-b border-editor-border">
      <div className="flex flex-wrap gap-1.5">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => handleQuickAction(action.prompt)}
            className="flex items-center gap-1 px-2 py-1 bg-editor-hover hover:bg-editor-active rounded text-xs transition-colors"
          >
            {action.icon}
            <span>{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function getEndpoint(agent: AgentType): string {
  switch (agent) {
    case "director":
      return "/api/ai/transcribe";
    case "picasso":
      return "/api/ai/generate";
    case "dicaprio":
      return "/api/ai/animate";
  }
}
