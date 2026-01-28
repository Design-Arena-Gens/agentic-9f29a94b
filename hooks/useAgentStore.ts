import { create } from "zustand";
import { nanoid } from "nanoid";
import type {
  AgentConfig,
  AgentPersona,
  AutomationStep,
  Intent,
  KnowledgeBaseItem,
  Message
} from "@/lib/agent";
import { defaultConfig } from "@/lib/agent";

export type ConversationState = {
  messages: Message[];
  addMessage: (message: Omit<Message, "id" | "timestamp">) => void;
  resetConversation: () => void;
};

export type AgentState = {
  config: AgentConfig;
  updatePersona: (persona: Partial<AgentPersona>) => void;
  addIntent: (intent: Omit<Intent, "id">) => void;
  updateIntent: (id: string, update: Partial<Intent>) => void;
  removeIntent: (id: string) => void;
  addKnowledge: (item: Omit<KnowledgeBaseItem, "id">) => void;
  updateKnowledge: (id: string, update: Partial<KnowledgeBaseItem>) => void;
  removeKnowledge: (id: string) => void;
  addAutomation: (step: Omit<AutomationStep, "id">) => void;
  updateAutomation: (id: string, update: Partial<AutomationStep>) => void;
  removeAutomation: (id: string) => void;
};

const createMessage = (input: Omit<Message, "id" | "timestamp">): Message => ({
  ...input,
  id: nanoid(),
  timestamp: new Date().toISOString()
});

export const useConversationStore = create<ConversationState>((set) => ({
  messages: [],
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, createMessage(message)]
    })),
  resetConversation: () => set({ messages: [] })
}));

export const useAgentStore = create<AgentState>((set) => ({
  config: defaultConfig,
  updatePersona: (persona) =>
    set((state) => ({
      config: {
        ...state.config,
        persona: { ...state.config.persona, ...persona }
      }
    })),
  addIntent: (intent) =>
    set((state) => ({
      config: {
        ...state.config,
        intents: [...state.config.intents, { ...intent, id: nanoid() }]
      }
    })),
  updateIntent: (id, update) =>
    set((state) => ({
      config: {
        ...state.config,
        intents: state.config.intents.map((intent) =>
          intent.id === id ? { ...intent, ...update } : intent
        )
      }
    })),
  removeIntent: (id) =>
    set((state) => ({
      config: {
        ...state.config,
        intents: state.config.intents.filter((intent) => intent.id !== id)
      }
    })),
  addKnowledge: (item) =>
    set((state) => ({
      config: {
        ...state.config,
        knowledge: [...state.config.knowledge, { ...item, id: nanoid() }]
      }
    })),
  updateKnowledge: (id, update) =>
    set((state) => ({
      config: {
        ...state.config,
        knowledge: state.config.knowledge.map((knowledge) =>
          knowledge.id === id ? { ...knowledge, ...update } : knowledge
        )
      }
    })),
  removeKnowledge: (id) =>
    set((state) => ({
      config: {
        ...state.config,
        knowledge: state.config.knowledge.filter((knowledge) => knowledge.id !== id)
      }
    })),
  addAutomation: (step) =>
    set((state) => ({
      config: {
        ...state.config,
        automations: [...state.config.automations, { ...step, id: nanoid() }]
      }
    })),
  updateAutomation: (id, update) =>
    set((state) => ({
      config: {
        ...state.config,
        automations: state.config.automations.map((automation) =>
          automation.id === id ? { ...automation, ...update } : automation
        )
      }
    })),
  removeAutomation: (id) =>
    set((state) => ({
      config: {
        ...state.config,
        automations: state.config.automations.filter((automation) => automation.id !== id)
      }
    }))
}));
