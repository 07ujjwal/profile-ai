"use client";

import { motion } from "motion/react";
import { Bot, Sparkles } from "lucide-react";
import { useAIAssistant } from "../hooks/use-ai-assistant";

export default function AIAssistantLauncher() {
  const { isOpen, toggleAssistant } = useAIAssistant();

  if (isOpen) return null;

  return (
    <motion.button
      type="button"
      onClick={toggleAssistant}
      aria-label="Open Profile AI assistant"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-6 right-6 z-[9997] flex size-14 items-center justify-center rounded-full border border-cyan-400/30 bg-[#080e1c] text-cyan-300 shadow-[0_0_35px_rgba(34,211,238,0.25)]"
    >
      <Bot size={24} />

      <span className="absolute -right-1 -top-1">
        <Sparkles size={15} className="text-purple-400" />
      </span>

      <span className="absolute inset-0 rounded-full border border-cyan-400/20 animate-ping opacity-20" />
    </motion.button>
  );
}