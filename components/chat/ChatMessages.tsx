"use client";

import { useEffect, useRef } from "react";
import { useChatStore } from "@/lib/stores/chatStore";
import { useEditorStore } from "@/lib/stores/editorStore";
import type { AgentType, ChatMessage } from "@/lib/stores/types";
import { Image, Video, Music, Plus, Loader2 } from "lucide-react";

interface ChatMessagesProps {
  agent: AgentType;
}

export function ChatMessages({ agent }: ChatMessagesProps) {
  const messages = useChatStore((s) => s.messages[agent]);
  const isLoading = useChatStore((s) => s.isLoading[agent]);
  const error = useChatStore((s) => s.error[agent]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center text-gray-500">
          <p className="text-sm">No messages yet</p>
          <p className="text-xs mt-1">Try a quick action or type a message</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}

      {isLoading && (
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Processing...</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded text-red-400 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const addAsset = useEditorStore((s) => s.addAsset);
  const addClip = useEditorStore((s) => s.addClip);

  const handleInsertToTimeline = (attachment: ChatMessage["attachments"][0]) => {
    // First add as asset
    const assetId = addAsset({
      name: `${message.agent}-generated`,
      type: attachment.type,
      url: attachment.url,
      durationFrames: attachment.type === "image" ? 150 : 300,
    });

    // Then add to timeline
    const trackId = attachment.type === "audio" ? "a1" : "v1";
    addClip(trackId, {
      assetId,
      startFrame: 0,
      durationFrames: attachment.type === "image" ? 150 : 300,
      inPoint: 0,
      outPoint: attachment.type === "image" ? 150 : 300,
      name: `${message.agent}-generated`,
    });
  };

  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-lg p-3 ${
          isUser
            ? "bg-accent-primary/20 text-white"
            : "bg-editor-surface border border-editor-border text-gray-200"
        }`}
      >
        {/* Message content */}
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>

        {/* Attachments */}
        {message.attachments && message.attachments.length > 0 && (
          <div className="mt-3 space-y-2">
            {message.attachments.map((attachment, index) => (
              <div key={index} className="relative group">
                {attachment.type === "image" && (
                  <img
                    src={attachment.url}
                    alt="Generated"
                    className="rounded max-w-full h-auto max-h-48 object-contain bg-black/50"
                  />
                )}
                {attachment.type === "video" && (
                  <video
                    src={attachment.url}
                    className="rounded max-w-full h-auto max-h-48"
                    controls
                  />
                )}
                {attachment.type === "audio" && (
                  <audio src={attachment.url} className="w-full" controls />
                )}

                {/* Insert to timeline button */}
                <button
                  onClick={() => handleInsertToTimeline(attachment)}
                  className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-1 bg-accent-primary text-black text-xs font-medium rounded opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Plus className="w-3 h-3" />
                  Insert
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        {message.actions && message.actions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.actions.map((action, index) => (
              <button
                key={index}
                className="px-3 py-1 bg-editor-hover hover:bg-editor-active rounded text-xs transition-colors"
              >
                {action.label}
              </button>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <div className="mt-2 text-[10px] text-gray-500">
          {message.timestamp.toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
