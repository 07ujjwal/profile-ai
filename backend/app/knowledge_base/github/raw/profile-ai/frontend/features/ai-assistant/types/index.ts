export type ChatRole = "user" | "assistant";
export interface ChatMessage { id: string; role: ChatRole; content: string; createdAt: string; }
export interface ChatRequest { question: string; session_id?: string; }
export interface ChatResponse { session_id: string; question: string; answer: string; }
