
"use client";

import { motion } from "motion/react";
import {
  ArrowUp,
  Mail,
  Sparkles,
} from "lucide-react";

const socialLinks = [
  {
    label: "GitHub",
    href: "https://github.com/07ujjwal",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/singh-ujjwal45/",
  },
  {
    label: "Email",
    href: "mailto:ujjwalbit45@gmail.com",
    icon: Mail,
  },
];

const navigationLinks = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Education", href: "#education" },
  { label: "Certifications", href: "#certifications" },
  { label: "AI Assistant", href: "#ai-assistant" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  const currentYear = 2027;
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#05070d]">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[600px] -translate-x-1/2 rounded-full bg-cyan-500/5 blur-[120px]" />

      <div className="section-container relative mx-auto max-w-7xl px-6 py-14 md:px-10">
        {/* Main footer */}
        <div className="grid gap-12 md:grid-cols-[1.3fr_0.7fr_1fr]">
          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <a href="#home" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
                <Sparkles size={20} />
              </div>

              <div>
                <p className="text-lg font-bold tracking-wide text-white">
                  UJJWAL<span className="text-cyan-400">.DEV</span>
                </p>
                <p className="text-[10px] tracking-[0.25em] text-slate-500">
                  DIGITAL ENGINEER
                </p>
              </div>
            </a>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              Building intelligent systems, scalable applications,
              and automation-driven experiences.
            </p>

            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={label !== "Email" ? "_blank" : undefined}
                  rel={label !== "Email" ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-400 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
                >
                  
                </a>
              ))}
            </div>
          </motion.div>

          {/* Navigation */}
          <div>
            <h3 className="mb-5 text-xs font-semibold tracking-[0.2em] text-cyan-300">
              NAVIGATION
            </h3>

            <nav className="grid grid-cols-2 gap-x-5 gap-y-3">
              {navigationLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm text-slate-400 transition hover:text-cyan-300"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Closing CTA */}
          <div>
            <h3 className="mb-5 text-xs font-semibold tracking-[0.2em] text-cyan-300">
              HAVE A PROJECT?
            </h3>

            <p className="text-sm leading-7 text-slate-400">
              Let's turn an idea into something impactful.
              I'm always interested in meaningful collaborations
              and exciting technical challenges.
            </p>

            <a
              href="#contact"
              className="group mt-6 inline-flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-5 py-3 text-sm font-medium text-cyan-300 transition hover:border-cyan-400/50 hover:bg-cyan-400/10"
            >
              Let's Connect
              <ArrowUp
                size={15}
                className="rotate-45 transition group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-7 sm:flex-row">
          <p className="text-center text-xs text-slate-500">
            © {currentYear} Ujjwal Kumar Singh. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Designed with</span>
            <span className="text-cyan-400">✦</span>
            <span>Built with Next.js & passion.</span>
          </div>

          <a
            href="#home"
            aria-label="Back to top"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition hover:border-cyan-400/30 hover:text-cyan-300"
          >
            <ArrowUp size={16} />
          </a>
        </div>
      </div>
    </footer>
  );
}
