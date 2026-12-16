import { apiRequest } from "../api-client";
import type { ChatRequest, ChatResponse } from "../../types";

export function sendChatMessage(payload: ChatRequest): Promise<ChatResponse> {
  return apiRequest<ChatResponse>("/api/chat", {
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 120_000,
  });
}
