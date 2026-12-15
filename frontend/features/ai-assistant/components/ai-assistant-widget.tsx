"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bot,
  LoaderCircle,
  MessageSquare,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";

import { useAIAssistant } from "../hooks/use-ai-assistant";
import ChatMessage from "./chat-message";
import ChatInput from "./chat-input";

const suggestions = [
  "Tell me about my projects",
  "What are my technical skills?",
  "Explain my Agentic AI experience",
  "What is my educational background?",
];

export default function AIAssistantWidget() {
  const {
    isOpen,
    closeAssistant,
    messages,
    isLoading,
    error,
    sendMessage,
    resetChat,
  } = useAIAssistant();

  const scroller = useRef<HTMLDivElement>(null);

  // Handle Escape key and lock background scrolling.
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeAssistant();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, closeAssistant]);

  // Scroll to the latest message.
  useEffect(() => {
    if (!isOpen || !scroller.current) return;

    scroller.current.scrollTo({
      top: scroller.current.scrollHeight,
      behavior: "smooth",
    });
  }, [isOpen, messages, isLoading]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.button
            type="button"
            aria-label="Close assistant backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAssistant}
            className="fixed inset-0 z-[9998] cursor-default bg-slate-950/65 backdrop-blur-sm"
          />

          {/* Assistant popup */}
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Profile AI assistant"
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 28,
            }}
            className="fixed bottom-4 right-4 z-[9999] flex h-[min(690px,calc(100dvh-32px))] w-[min(430px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl border border-cyan-400/20 bg-[#080e1c]/95 shadow-[0_0_70px_rgba(34,211,238,0.13)] backdrop-blur-2xl sm:bottom-6 sm:right-6"
          >
            {/* Header */}
            <header className="relative flex items-center justify-between border-b border-white/10 px-4 py-3.5">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

              <div className="flex items-center gap-3">
                <div className="relative grid size-10 place-items-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                  <Bot size={21} />

                  <span className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-[#080e1c] bg-emerald-400" />
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                    Profile AI
                    <Sparkles size={13} className="text-cyan-300" />
                  </div>

                  <p className="text-[11px] text-emerald-400">
                    Portfolio assistant
                  </p>
                </div>
              </div>

              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={resetChat}
                  disabled={isLoading}
                  aria-label="New chat"
                  className="rounded-lg p-2 text-slate-400 hover:text-cyan-300 disabled:opacity-40"
                >
                  <RotateCcw size={15} />
                </button>

                <button
                  type="button"
                  onClick={closeAssistant}
                  aria-label="Close assistant"
                  className="rounded-lg p-2 text-slate-400 hover:text-red-300"
                >
                  <X size={18} />
                </button>
              </div>
            </header>

            {/* Description */}
            <div className="border-b border-white/5 px-4 py-2.5 text-xs leading-5 text-slate-500">
              Ask about projects, skills, experience, or technical background.
            </div>

            {/* Messages */}
            <div
              ref={scroller}
              className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3.5"
            >
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-cyan-300">
                  <LoaderCircle size={14} className="animate-spin" />
                  Retrieving context...
                </div>
              )}
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="mx-3 mb-2 rounded-xl border border-red-400/20 bg-red-400/5 px-3 py-2 text-xs text-red-300"
              >
                {error}
              </div>
            )}

            {/* Suggested prompts */}
            {messages.length <= 1 && (
              <div className="border-t border-white/10 px-3 py-3">
                <div className="mb-2 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <MessageSquare size={12} />
                  Try asking
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((question) => (
                    <button
                      type="button"
                      key={question}
                      disabled={isLoading}
                      onClick={() => sendMessage(question)}
                      className="rounded-full border border-white/10 px-2.5 py-1.5 text-[10px] text-slate-400 hover:border-cyan-400/30 hover:text-cyan-300 disabled:opacity-40"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <ChatInput isLoading={isLoading} onSend={sendMessage} />
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}