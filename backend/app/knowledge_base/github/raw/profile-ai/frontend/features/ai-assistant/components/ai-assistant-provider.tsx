"use client";
import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, Sparkles, X } from "lucide-react";
import { AIAssistantContext } from "../hooks/use-ai-assistant";
import { useAIChat } from "../hooks/use-ai-chat";
import AIAssistantWidget from "./ai-assistant-widget";
export default function AIAssistantProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const chat = useAIChat();
  const openAssistant = useCallback(() => setIsOpen(true), []);
  const closeAssistant = useCallback(() => setIsOpen(false), []);
  const toggleAssistant = useCallback(() => setIsOpen(v => !v), []);
  return <AIAssistantContext.Provider value={{ ...chat, isOpen, openAssistant, closeAssistant, toggleAssistant }}>
    {children}
    <motion.button type="button" onClick={toggleAssistant} aria-label={isOpen ? "Close Profile AI" : "Open Profile AI"} whileHover={{ scale: 1.07 }} whileTap={{ scale: .94 }} className="fixed bottom-5 right-5 z-[9997] grid size-14 place-items-center rounded-2xl border border-cyan-300/30 bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 text-white shadow-[0_0_30px_rgba(34,211,238,0.22)] sm:bottom-7 sm:right-7">
      <motion.span animate={{ scale: [1, 1.35, 1], opacity: [.35, 0, .35] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} className="absolute inset-0 rounded-2xl border border-cyan-300/50"/>
      <AnimatePresence mode="wait">{isOpen ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}><X size={24}/></motion.div> : <motion.div key="bot" initial={{ scale: .6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .6, opacity: 0 }} className="relative"><Bot size={24}/><Sparkles size={12} className="absolute -right-2 -top-2 text-cyan-100"/></motion.div>}</AnimatePresence>
    </motion.button>
    <AIAssistantWidget/>
  </AIAssistantContext.Provider>;
}
