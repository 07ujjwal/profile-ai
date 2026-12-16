export type ChatRole = "user" | "assistant";
export interface ChatMessage { id: string; role: ChatRole; content: string; createdAt: string; }
export type { ChatRequest, ChatResponse } from "@/types";
