"use client";

import { Timeline } from "@/components/timeline/Timeline";

export function TimelinePanel() {
  return (
    <div className="h-full flex flex-col bg-editor-bg">
      <Timeline />
    </div>
  );
}
