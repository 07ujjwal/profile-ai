"use client";
import { useCallback, useRef, useState } from "react";
import type { ChatMessage } from "../types";
import { sendChatMessage } from "../services/chat-api";
const welcome: ChatMessage = { id: "welcome", role: "assistant", content: "Hi! I'm Profile AI. Ask me about the portfolio, projects, skills, or experience.", createdAt: new Date().toISOString() };
const makeMessage = (role: ChatMessage["role"], content: string): ChatMessage => ({ id: crypto.randomUUID(), role, content, createdAt: new Date().toISOString() });
export function useAIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lock = useRef(false);
  const sendMessage = useCallback(async (raw: string) => {
    const question = raw.trim();
    if (!question || lock.current) return;
    if (question.length > 1000) { setError("Question must be 1000 characters or fewer."); return; }
    lock.current = true; setIsLoading(true); setError(null);
    setMessages(m => [...m, makeMessage("user", question)]);
    try {
      const data = await sendChatMessage({ question, ...(sessionId ? { session_id: sessionId } : {}) });
      setSessionId(data.session_id);
      setMessages(m => [...m, makeMessage("assistant", data.answer)]);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not connect to Profile AI."); }
    finally { lock.current = false; setIsLoading(false); }
  }, [sessionId]);
  const resetChat = useCallback(() => {
    if (lock.current) return;
    setMessages([makeMessage("assistant", "A new conversation is ready. What would you like to know?")]);
    setSessionId(null); setError(null);
  }, []);
  return { messages, sessionId, isLoading, error, sendMessage, resetChat };
}
