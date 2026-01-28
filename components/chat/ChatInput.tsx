"use client";

import { useState, useCallback, useRef } from "react";
import { useChatStore } from "@/lib/stores/chatStore";
import type { AgentType } from "@/lib/stores/types";
import { Send, Paperclip, Loader2, X } from "lucide-react";

interface ChatInputProps {
  agent: AgentType;
}

export function ChatInput({ agent }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addMessage = useChatStore((s) => s.addMessage);
  const setLoading = useChatStore((s) => s.setLoading);
  const setError = useChatStore((s) => s.setError);
  const isLoading = useChatStore((s) => s.isLoading[agent]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFile(file);
    }
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if ((!message.trim() && !attachedFile) || isLoading) return;

      const userMessage = message.trim();
      setMessage("");
      const file = attachedFile;
      setAttachedFile(null);

      // Add user message
      addMessage(agent, {
        agent,
        role: "user",
        content: userMessage || (file ? `Processing ${file.name}...` : ""),
      });

      // Send to API
      setLoading(agent, true);
      setError(agent, null);

      try {
        let uploadedUrl: string | null = null;

        // Upload file first if attached
        if (file) {
          const formData = new FormData();
          formData.append("file", file);
          const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
          if (!uploadRes.ok) throw new Error("Failed to upload file");
          const uploadData = await uploadRes.json();
          uploadedUrl = uploadData.file.url;
        }

        // Determine endpoint and payload
        const endpoint = getEndpoint(agent, userMessage, !!uploadedUrl);
        const payload = buildPayload(agent, userMessage, uploadedUrl);

        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `Request failed with status ${response.status}`);
        }

        const data = await response.json();

        // Add assistant response
        addMessage(agent, {
          agent,
          role: "assistant",
          content: data.message || "Here's the result:",
          attachments: data.output
            ? [
                {
                  assetId: data.assetId || "",
                  url: data.output,
                  type: data.type || "image",
                },
              ]
            : undefined,
          status: "complete",
        });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
        setError(agent, errorMessage);
        addMessage(agent, {
          agent,
          role: "assistant",
          content: `Sorry, I encountered an error: ${errorMessage}`,
          status: "error",
        });
      } finally {
        setLoading(agent, false);
      }
    },
    [message, attachedFile, agent, isLoading, addMessage, setLoading, setError]
  );

  const getPlaceholder = () => {
    switch (agent) {
      case "director":
        return "Describe audio processing task...";
      case "picasso":
        return "Describe the image you want to generate...";
      case "dicaprio":
        return "Describe the animation you want...";
    }
  };

  const acceptTypes = agent === "director" ? "audio/*,video/*" : agent === "dicaprio" ? "image/*" : "*/*";

  return (
    <form onSubmit={handleSubmit} className="p-3 border-t border-editor-border">
      {/* Attached file indicator */}
      {attachedFile && (
        <div className="flex items-center gap-2 mb-2 px-2 py-1 bg-editor-hover rounded text-xs">
          <span className="truncate flex-1">{attachedFile.name}</span>
          <button
            type="button"
            onClick={() => setAttachedFile(null)}
            className="p-0.5 hover:bg-red-500/20 rounded"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        {/* File attachment button */}
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptTypes}
          onChange={handleFileSelect}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-2 hover:bg-editor-hover rounded-lg transition-colors"
          title={`Attach ${agent === "director" ? "audio/video" : agent === "dicaprio" ? "image" : "file"}`}
        >
          <Paperclip className="w-5 h-5" />
        </button>

        <div className="flex-1 relative">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder={getPlaceholder()}
            rows={1}
            className="w-full px-3 py-2 bg-editor-bg border border-editor-border rounded-lg resize-none text-sm text-white placeholder-gray-500 focus:outline-none focus:border-accent-primary/50 transition-colors"
            style={{ minHeight: 40, maxHeight: 120 }}
            disabled={isLoading}
          />
        </div>

        <button
          type="submit"
          disabled={(!message.trim() && !attachedFile) || isLoading}
          className="p-2 bg-accent-primary text-black rounded-lg hover:bg-accent-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Send className="w-5 h-5" />
          )}
        </button>
      </div>

      <p className="mt-2 text-[10px] text-gray-500">
        Press Enter to send, Shift+Enter for new line
      </p>
    </form>
  );
}

function getEndpoint(agent: AgentType, message: string, hasFile: boolean): string {
  // Picasso always generates images from text prompts
  if (agent === "picasso") {
    return "/api/ai/generate";
  }

  // Director with file goes to transcribe or silence detection
  if (agent === "director" && hasFile) {
    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes("silence") || lowerMsg.includes("remove")) {
      return "/api/ai/silence";
    }
    return "/api/ai/transcribe";
  }

  // DiCaprio with file goes to animate
  if (agent === "dicaprio" && hasFile) {
    return "/api/ai/animate";
  }

  // For general messages without files, use chat endpoint
  return "/api/ai/chat";
}

function buildPayload(agent: AgentType, message: string, fileUrl: string | null): Record<string, unknown> {
  if (agent === "picasso") {
    return { prompt: message };
  }

  if (agent === "director" && fileUrl) {
    return { audioPath: fileUrl, prompt: message };
  }

  if (agent === "dicaprio" && fileUrl) {
    return { imagePath: fileUrl, prompt: message };
  }

  return { prompt: message, agent };
}
