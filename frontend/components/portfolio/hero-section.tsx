
"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  Code2,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";

import { useAIAssistant } from "@/features/ai-assistant/hooks/use-ai-assistant";
import { getSkills } from "@/lib/api/skills";
import { useApiResource } from "@/lib/use-api-resource";


const roles = [
  "PYTHON DEVELOPER",
  "AI ENGINEER",
  "RAG DEVELOPER",
  "AUTOMATION ENGINEER",
];

const loadHeroSkills = () => getSkills({ limit: 200 });

export default function HeroSection() {
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const reduceMotion = useReducedMotion();

  const { openAssistant } = useAIAssistant();
  const skillsState = useApiResource(loadHeroSkills);

  useEffect(() => {
    const currentRole = roles[roleIndex];

    if (reduceMotion) {
      setTypedText(currentRole);
      return;
    }

    const speed = deleting ? 35 : 75;

    const timeout = setTimeout(() => {
      if (!deleting) {
        setTypedText(currentRole.substring(0, typedText.length + 1));

        if (typedText.length === currentRole.length) {
          setTimeout(() => setDeleting(true), 1200);
        }
      } else {
        setTypedText(currentRole.substring(0, typedText.length - 1));

        if (typedText.length === 0) {
          setDeleting(false);
          setRoleIndex((prev) => (prev + 1) % roles.length);
        }
      }
    }, speed);

    return () => clearTimeout(timeout);
  }, [typedText, deleting, roleIndex, reduceMotion]);

  const reveal = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden px-4 pb-16 pt-32 sm:px-6 lg:px-10"
    >
      {/* Ambient Background */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          animate={
            reduceMotion
              ? {}
              : {
                  x: [0, 60, -30, 0],
                  y: [0, -40, 30, 0],
                  scale: [1, 1.15, 0.95, 1],
                }
          }
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-[10%] top-[15%] h-64 w-64 rounded-full bg-cyan-500/10 blur-[100px] sm:h-96 sm:w-96"
        />

        <motion.div
          animate={
            reduceMotion
              ? {}
              : {
                  x: [0, -50, 40, 0],
                  y: [0, 50, -30, 0],
                }
          }
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[5%] right-[5%] h-64 w-64 rounded-full bg-blue-600/10 blur-[100px] sm:h-96 sm:w-96"
        />


{/* Floating particles */}
{!reduceMotion &&
  Array.from({ length: 18 }).map((_, index) => (
    <motion.div
      key={index}
      animate={{
        y: [0, -35, 0],
        opacity: [0.15, 0.7, 0.15],
      }}
      transition={{
        duration: 3 + (index % 5),
        repeat: Infinity,
        delay: index * 0.2,
      }}
      className="absolute h-1 w-1 rounded-full bg-cyan-300"
      style={{
        left: `${(index * 37) % 100}%`,
        top: `${(index * 23) % 100}%`,
      }}
    />
  ))}


      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
        {/* LEFT CONTENT */}
        <div className="relative z-10">
          <motion.div
            variants={reveal}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.7 }}
            className="mb-8 inline-flex items-center gap-3 rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2"
          >
            <motion.span
              animate={reduceMotion ? {} : { opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="h-2 w-2 rounded-full bg-cyan-400"
            />
            <span className="text-[10px] font-medium tracking-[0.2em] text-cyan-300 sm:text-xs">
              SYSTEM ONLINE — OPEN TO OPPORTUNITIES
            </span>
          </motion.div>

          <motion.p
            variants={reveal}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.15, duration: 0.7 }}
            className="mb-4 text-sm tracking-[0.35em] text-slate-400"
          >
            HELLO, I AM
          </motion.p>

          <motion.h1
            variants={reveal}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.25, duration: 0.8 }}
            className="text-4xl font-black leading-[1.1] tracking-tight text-white sm:text-5xl md:text-6xl xl:text-7xl"
          >
            UJJWAL
            <br />
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-cyan-500 bg-clip-text text-transparent">
              KUMAR SINGH
            </span>
          </motion.h1>

          {/* Animated Role */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-6 flex min-h-9 items-center gap-2 font-mono text-sm tracking-wider text-cyan-300 sm:text-lg"
          >
            <Terminal className="h-5 w-5 shrink-0" />
            <span>{typedText}</span>
            {!reduceMotion && (
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="h-5 w-0.5 bg-cyan-300"
              />
            )}
          </motion.div>

          <motion.p
            variants={reveal}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.7, duration: 0.8 }}
            className="mt-6 max-w-xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8"
          >
            Building intelligent systems, scalable backend applications, and
            AI-powered automation. I transform complex problems into elegant
            engineering solutions.
          </motion.p>

          {/* Skills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="mt-8 flex flex-wrap gap-2"
          >
            {skillsState.status === "success" &&
              skillsState.data.slice(0, 5).map((skill, index) => (
              <motion.span
                key={skill.id}
                whileHover={
                  reduceMotion
                    ? {}
                    : { scale: 1.08, y: -3, borderColor: "rgba(34,211,238,0.7)" }
                }
                transition={{ duration: 0.2 }}
                className="rounded-lg border border-cyan-400/15 bg-slate-900/60 px-3 py-2 text-[10px] tracking-[0.15em] text-cyan-200 sm:text-xs"
              >
                {skill.name.toUpperCase()}
              </motion.span>
            ))}
            {skillsState.status === "loading" && (
              <span className="font-mono text-[10px] tracking-widest text-slate-500">
                LOADING SKILLS
              </span>
            )}
            {skillsState.status === "error" && (
              <span
                role="status"
                className="font-mono text-[10px] tracking-widest text-amber-300"
              >
                SKILLS UNAVAILABLE
              </span>
            )}
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
            className="mt-10 flex flex-col gap-4 sm:flex-row"
          >
            <motion.a
              href="#projects"
              whileHover={reduceMotion ? {} : { scale: 1.04, y: -3 }}
              whileTap={{ scale: 0.96 }}
              className="group flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-4 text-sm font-bold tracking-wider text-white shadow-[0_0_25px_rgba(0,212,255,0.2)] transition-shadow hover:shadow-[0_0_40px_rgba(0,212,255,0.4)]"
            >
              <Code2 className="h-5 w-5" />
              EXPLORE PROJECTS
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </motion.a>

            <motion.a
              href="#ai-assistant"
               onClick={openAssistant}
              whileHover={reduceMotion ? {} : { scale: 1.04, y: -3 }}
              whileTap={{ scale: 0.96 }}
              className="flex items-center justify-center gap-3 rounded-xl border border-cyan-400/25 bg-slate-900/50 px-6 py-4 text-sm font-bold tracking-wider text-cyan-300 transition-colors hover:bg-cyan-400/10"
            >
              <Sparkles className="h-5 w-5" />
              INTERACT WITH AI
            </motion.a>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 }}
            className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-cyan-400/10 pt-6"
          >
            {[
              {
                value:
                  skillsState.status === "success"
                    ? `${skillsState.data.length}+`
                    : "--",
                label: "SKILLS",
              },
              {
                value:
                  skillsState.status === "success"
                    ? String(
                        new Set(skillsState.data.map((skill) => skill.category))
                          .size,
                      ).padStart(2, "0")
                    : "--",
                label: "SKILL DOMAINS",
              },
              { value: "API", label: "LIVE DATA" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-cyan-300 sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-[9px] tracking-[0.12em] text-slate-500 sm:text-[10px]">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* RIGHT ORB */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7, x: 40 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
          className="relative mx-auto flex w-full max-w-[450px] items-center justify-center"
        >
          <div className="relative aspect-square w-full">
            {/* Outer Ring */}
            <motion.div
              animate={reduceMotion ? {} : { rotate: 360 }}
              transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
              className="absolute inset-[2%] rounded-full border border-cyan-400/20"
            >
              <span className="absolute left-[15%] top-[8%] h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_15px_#22d3ee]" />
            </motion.div>

            {/* Second Ring */}
            <motion.div
              animate={reduceMotion ? {} : { rotate: -360 }}
              transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
              className="absolute inset-[10%] rounded-full border border-dashed border-blue-400/30"
            >
              <span className="absolute right-[10%] top-[30%] h-2 w-2 rounded-full bg-blue-300 shadow-[0_0_12px_#60a5fa]" />
            </motion.div>

            {/* Third Ring */}
            <motion.div
              animate={
                reduceMotion
                  ? {}
                  : { rotate: 360, scale: [1, 1.03, 1] }
              }
              transition={{
                rotate: { duration: 18, repeat: Infinity, ease: "linear" },
                scale: { duration: 4, repeat: Infinity, ease: "easeInOut" },
              }}
              className="absolute inset-[20%] rounded-full border border-cyan-300/20"
            />

            {/* Core Glow */}
            <motion.div
              animate={
                reduceMotion
                  ? {}
                  : {
                      scale: [1, 1.08, 1],
                      opacity: [0.5, 0.8, 0.5],
                    }
              }
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-[25%] rounded-full bg-cyan-500/10 blur-3xl"
            />

            {/* Orb */}
            <motion.div
              animate={
                reduceMotion
                  ? {}
                  : {
                      y: [0, -12, 0],
                      rotate: [0, 3, -3, 0],
                    }
              }
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-[27%] flex items-center justify-center rounded-full border border-cyan-300/30 bg-gradient-to-br from-cyan-400/15 via-blue-500/10 to-transparent shadow-[inset_0_0_45px_rgba(34,211,238,0.12),0_0_60px_rgba(0,212,255,0.12)] backdrop-blur-sm"
            >
              <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full">
                <motion.div
                  animate={reduceMotion ? {} : { rotate: 360 }}
                  transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="absolute inset-[10%] rounded-full border border-cyan-300/20"
                />

                <Zap className="h-16 w-16 text-cyan-300 drop-shadow-[0_0_25px_rgba(34,211,238,0.8)] sm:h-20 sm:w-20" />

                <motion.div
                  animate={reduceMotion ? {} : { opacity: [0.2, 0.7, 0.2] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 bg-gradient-to-t from-cyan-500/10 to-transparent"
                />
              </div>
            </motion.div>

            {/* Floating HUD Labels */}
            <motion.div
              animate={reduceMotion ? {} : { y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute left-0 top-[20%] rounded-xl border border-cyan-400/20 bg-[#07111f]/80 p-3 backdrop-blur-xl"
            >
              <p className="text-[9px] tracking-widest text-slate-500">
                CORE STATUS
              </p>
              <p className="mt-1 font-mono text-xs text-cyan-300">
                <span className="mr-2 text-green-400">●</span>ACTIVE
              </p>
            </motion.div>

            <motion.div
              animate={reduceMotion ? {} : { y: [0, 8, 0] }}
              transition={{ duration: 5, repeat: Infinity }}
              className="absolute bottom-[18%] right-0 rounded-xl border border-blue-400/20 bg-[#07111f]/80 p-3 backdrop-blur-xl"
            >
              <p className="text-[9px] tracking-widest text-slate-500">
                AI CAPABILITY
              </p>
              <p className="mt-1 font-mono text-xs text-blue-300">
                RAG + AGENTS
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.a
        href="#about"
        animate={reduceMotion ? {} : { y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-slate-500 transition-colors hover:text-cyan-300 sm:flex"
      >
        <span className="text-[9px] tracking-[0.3em]">SCROLL TO EXPLORE</span>
        <ArrowDown className="h-4 w-4" />
      </motion.a>
    </section>
  );
}
