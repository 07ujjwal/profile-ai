"use client";
import { createContext, useContext } from "react";
import type { useAIChat } from "./use-ai-chat";
export type ChatState = ReturnType<typeof useAIChat>;
export interface AssistantContext extends ChatState {
  isOpen: boolean; openAssistant: () => void; closeAssistant: () => void; toggleAssistant: () => void;
}
export const AIAssistantContext = createContext<AssistantContext | null>(null);
export function useAIAssistant() {
  const value = useContext(AIAssistantContext);
  if (!value) throw new Error("useAIAssistant must be used within AIAssistantProvider");
  return value;
}
