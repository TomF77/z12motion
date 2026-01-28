"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { useEditorStore } from "@/lib/stores/editorStore";
import { useChatStore } from "@/lib/stores/chatStore";
import { ChatMessages } from "./ChatMessages";
import { QuickActions } from "./QuickActions";
import { ChatInput } from "./ChatInput";
import { Clapperboard, Palette, Video } from "lucide-react";
import type { AgentType } from "@/lib/stores/types";

const agents: { id: AgentType; name: string; icon: React.ReactNode; color: string; description: string }[] = [
  {
    id: "director",
    name: "Director",
    icon: <Clapperboard className="w-4 h-4" />,
    color: "text-agent-director",
    description: "Audio processing, transcription, silence removal",
  },
  {
    id: "picasso",
    name: "Picasso",
    icon: <Palette className="w-4 h-4" />,
    color: "text-agent-picasso",
    description: "AI image generation from text prompts",
  },
  {
    id: "dicaprio",
    name: "DiCaprio",
    icon: <Video className="w-4 h-4" />,
    color: "text-agent-dicaprio",
    description: "Animate images to video",
  },
];

export function AgentTabs() {
  const activeChatAgent = useEditorStore((s) => s.activeChatAgent);
  const setActiveChatAgent = useEditorStore((s) => s.setActiveChatAgent);
  const messages = useChatStore((s) => s.messages);
  const isLoading = useChatStore((s) => s.isLoading);

  return (
    <Tabs.Root
      value={activeChatAgent}
      onValueChange={(v) => setActiveChatAgent(v as AgentType)}
      className="flex flex-col h-full"
    >
      {/* Tab list */}
      <Tabs.List className="flex border-b border-editor-border bg-editor-surface">
        {agents.map((agent) => (
          <Tabs.Trigger
            key={agent.id}
            value={agent.id}
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-sm transition-colors border-b-2 border-transparent data-[state=active]:border-current ${agent.color} data-[state=inactive]:text-gray-500 hover:text-gray-300`}
          >
            {agent.icon}
            <span className="hidden sm:inline">{agent.name}</span>
            {messages[agent.id].length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-white/10 rounded-full">
                {messages[agent.id].length}
              </span>
            )}
          </Tabs.Trigger>
        ))}
      </Tabs.List>

      {/* Tab content */}
      {agents.map((agent) => (
        <Tabs.Content
          key={agent.id}
          value={agent.id}
          className="flex-1 flex flex-col min-h-0 data-[state=inactive]:hidden"
        >
          {/* Agent description */}
          <div className="px-3 py-2 bg-editor-bg/50 border-b border-editor-border">
            <p className="text-xs text-gray-500">{agent.description}</p>
          </div>

          {/* Quick actions */}
          <QuickActions agent={agent.id} />

          {/* Chat messages */}
          <div className="flex-1 min-h-0">
            <ChatMessages agent={agent.id} />
          </div>

          {/* Chat input */}
          <ChatInput agent={agent.id} />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
