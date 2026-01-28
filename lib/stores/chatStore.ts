import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { v4 as uuid } from "uuid";
import type { AgentType, ChatMessage, ChatAttachment, ChatAction } from "./types";

interface ChatState {
  messages: Record<AgentType, ChatMessage[]>;
  isLoading: Record<AgentType, boolean>;
  error: Record<AgentType, string | null>;
}

interface ChatActions {
  addMessage: (agent: AgentType, message: Omit<ChatMessage, "id" | "timestamp">) => string;
  updateMessage: (agent: AgentType, messageId: string, updates: Partial<ChatMessage>) => void;
  setLoading: (agent: AgentType, isLoading: boolean) => void;
  setError: (agent: AgentType, error: string | null) => void;
  clearMessages: (agent: AgentType) => void;
  clearAllMessages: () => void;
}

const initialState: ChatState = {
  messages: {
    director: [],
    picasso: [],
    dicaprio: [],
  },
  isLoading: {
    director: false,
    picasso: false,
    dicaprio: false,
  },
  error: {
    director: null,
    picasso: null,
    dicaprio: null,
  },
};

export const useChatStore = create<ChatState & ChatActions>()(
  immer((set) => ({
    ...initialState,

    addMessage: (agent, message) => {
      const id = uuid();
      set((state) => {
        state.messages[agent].push({
          ...message,
          id,
          timestamp: new Date(),
        });
      });
      return id;
    },

    updateMessage: (agent, messageId, updates) =>
      set((state) => {
        const message = state.messages[agent].find((m) => m.id === messageId);
        if (message) {
          Object.assign(message, updates);
        }
      }),

    setLoading: (agent, isLoading) =>
      set((state) => {
        state.isLoading[agent] = isLoading;
      }),

    setError: (agent, error) =>
      set((state) => {
        state.error[agent] = error;
      }),

    clearMessages: (agent) =>
      set((state) => {
        state.messages[agent] = [];
        state.error[agent] = null;
      }),

    clearAllMessages: () => set(initialState),
  }))
);

// Agent-specific hooks
export const useDirectorChat = () => {
  const messages = useChatStore((s) => s.messages.director);
  const isLoading = useChatStore((s) => s.isLoading.director);
  const error = useChatStore((s) => s.error.director);
  return { messages, isLoading, error };
};

export const usePicassoChat = () => {
  const messages = useChatStore((s) => s.messages.picasso);
  const isLoading = useChatStore((s) => s.isLoading.picasso);
  const error = useChatStore((s) => s.error.picasso);
  return { messages, isLoading, error };
};

export const useDiCaprioChat = () => {
  const messages = useChatStore((s) => s.messages.dicaprio);
  const isLoading = useChatStore((s) => s.isLoading.dicaprio);
  const error = useChatStore((s) => s.error.dicaprio);
  return { messages, isLoading, error };
};
