"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Cpu, MessageSquare } from "lucide-react";
import { useAIAssistant } from "@/features/ai-assistant/hooks/use-ai-assistant";

const navItems = [
  { label: "ABOUT", href: "#about" },
  { label: "SKILLS", href: "#skills" },
  { label: "MISSIONS", href: "#projects" },
  { label: "EXPERIENCE", href: "#experience" },
  { label: "EDUCATION", href: "#education" },
  { label: "CERTIFICATIONS", href: "#certifications" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Hook must be inside the component
  const { openAssistant } = useAIAssistant();

  const handleOpenAssistant = () => {
    setMenuOpen(false);
    openAssistant();
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-10"
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-cyan-400/15 bg-[#060b14]/80 px-5 py-4 shadow-[0_0_30px_rgba(0,212,255,0.04)] backdrop-blur-xl">

        {/* Logo */}
        <a href="#" className="group flex items-center gap-3">
          <motion.div
            whileHover={{ rotate: 180, scale: 1.1 }}
            transition={{ duration: 0.5 }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-400/10"
          >
            <Cpu className="h-5 w-5 text-cyan-300" />
          </motion.div>

          <div>
            <p className="text-sm font-bold tracking-[0.2em] text-white">
              NEON<span className="text-cyan-400">NEXUS</span>
            </p>
            <p className="text-[9px] tracking-[0.25em] text-slate-500">
              DEVELOPER SYSTEM
            </p>
          </div>
        </a>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {navItems.map((item, index) => (
            <motion.a
              key={item.label}
              href={item.href}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              className="group relative text-xs font-medium tracking-[0.15em] text-slate-400 transition-colors hover:text-cyan-300"
            >
              {item.label}

              <span className="absolute -bottom-2 left-0 h-px w-0 bg-cyan-400 transition-all duration-300 group-hover:w-full" />
            </motion.a>
          ))}
        </div>

        {/* Desktop AI CTA */}
        <motion.button
          type="button"
          onClick={openAssistant}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="hidden items-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-2.5 text-xs font-semibold tracking-wider text-cyan-300 transition-all hover:bg-cyan-400/20 lg:flex"
        >
          <MessageSquare className="h-4 w-4" />
          TALK TO AI
        </motion.button>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 text-cyan-300 lg:hidden"
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="mx-auto mt-2 max-w-7xl overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#060b14]/95 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-1 p-4">
              {navItems.map((item, index) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.06 }}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm tracking-widest text-slate-300 transition-colors hover:bg-cyan-400/10 hover:text-cyan-300"
                >
                  {item.label}
                </motion.a>
              ))}

              {/* Mobile AI CTA */}
              <button
                type="button"
                onClick={handleOpenAssistant}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-cyan-400/10 px-4 py-3 text-sm font-semibold tracking-wider text-cyan-300"
              >
                <MessageSquare size={16} />
                TALK TO AI
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}