"use client";

import { AgentTabs } from "@/components/chat/AgentTabs";

export function ChatPanel() {
  return (
    <div className="h-full flex flex-col">
      <AgentTabs />
    </div>
  );
}
