"use client";

import { AssetPanel } from "./AssetPanel";
import { PreviewPanel } from "./PreviewPanel";
import { ChatPanel } from "./ChatPanel";
import { TimelinePanel } from "./TimelinePanel";
import { TopBar } from "./TopBar";

export function EditorLayout() {
  return (
    <div className="flex flex-col h-full bg-editor-bg">
      {/* Top bar with project name, menu, export button */}
      <TopBar />

      {/* Main editor area */}
      <div className="flex flex-1 min-h-0">
        {/* Left panel: Assets */}
        <div className="w-64 border-r border-editor-border flex flex-col">
          <AssetPanel />
        </div>

        {/* Center: Preview + Timeline */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Preview area */}
          <div className="flex-1 min-h-0">
            <PreviewPanel />
          </div>

          {/* Timeline area */}
          <div className="h-64 border-t border-editor-border">
            <TimelinePanel />
          </div>
        </div>

        {/* Right panel: AI Chat */}
        <div className="w-80 border-l border-editor-border flex flex-col">
          <ChatPanel />
        </div>
      </div>
    </div>
  );
}
