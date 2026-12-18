import { apiRequest } from "../api-client";
import { RAG_API_BASE_URL } from "../config";
import type { ChatRequest, ChatResponse } from "../../types";

export function sendChatMessage(payload: ChatRequest): Promise<ChatResponse> {
  return apiRequest<ChatResponse>("/api/chat", {
    baseUrl: RAG_API_BASE_URL,
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 120_000,
  });
}
