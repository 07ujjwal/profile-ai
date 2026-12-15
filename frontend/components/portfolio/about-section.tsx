
"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  User,
  BriefcaseBusiness,
  GraduationCap,
  BrainCircuit,
  Code2,
  Database,
  Workflow,
  ArrowUpRight,
  Cpu,
} from "lucide-react";

const profileCards = [
  {
    icon: Code2,
    title: "BACKEND ENGINEERING",
    description: "Python, FastAPI, REST APIs, SQL",
    color: "text-cyan-300",
  },
  {
    icon: BrainCircuit,
    title: "GENERATIVE AI",
    description: "RAG, LangChain, LLM integrations",
    color: "text-blue-300",
  },
  {
    icon: Workflow,
    title: "AUTOMATION",
    description: "Enterprise RPA and workflow design",
    color: "text-purple-300",
  },
  {
    icon: Database,
    title: "DATA PROCESSING",
    description: "NumPy, Pandas, vector databases",
    color: "text-teal-300",
  },
];

const timeline = [
  {
    icon: BriefcaseBusiness,
    type: "PROFESSIONAL EXPERIENCE",
    title: "Enterprise Automation",
    organization: "Wipro",
    period: "CURRENT",
    description:
      "Working with enterprise automation solutions, process workflows, and application integrations.",
  },
  {
    icon: GraduationCap,
    type: "EDUCATION",
    title: "B.Tech — Computer Science",
    organization: "BIT Mesra, Ranchi Jharkhand",
    period: "2021 — 2025",
    description:
      "Built a foundation in software engineering, programming, databases, and computer science fundamentals.",
  },
];

export default function AboutSection() {
  const reduceMotion = useReducedMotion();

  const reveal = {
    hidden: { opacity: 0, y: 35 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section
      id="about"
      className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-10 lg:py-32"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute left-0 top-1/3 h-72 w-72 rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          variants={reveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mb-14"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-cyan-400" />
            <span className="font-mono text-xs tracking-[0.3em] text-cyan-300">
              01 / SYSTEM PROFILE
            </span>
          </div>

          <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            ABOUT{" "}
            <span className="bg-gradient-to-r from-cyan-300 to-blue-500 bg-clip-text text-transparent">
              ME
            </span>
          </h2>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
            An engineer focused on building intelligent software, scalable
            backend systems, and automation solutions. My goal is to bridge
            software engineering with practical AI applications.
          </p>
        </motion.div>

        {/* Main Layout */}
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Profile Card */}
          <motion.div
            variants={reveal}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8 }}
            whileHover={reduceMotion ? {} : { y: -5 }}
            className="neon-glass neon-border relative overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            {/* Card decoration */}
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative">
              <div className="mb-8 flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-400/10">
                  <User className="h-7 w-7 text-cyan-300" />
                </div>

                <span className="rounded-full border border-green-400/20 bg-green-400/5 px-3 py-1.5 font-mono text-[10px] tracking-widest text-green-300">
                  PROFILE ACTIVE
                </span>
              </div>

              <p className="font-mono text-xs tracking-[0.2em] text-slate-500">
                DEVELOPER IDENTIFICATION
              </p>

              <h3 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                Ujjwal Kumar Singh
              </h3>

              <p className="mt-3 font-mono text-sm text-cyan-300">
                Python Developer / AI Engineer
              </p>

              <div className="my-8 h-px bg-gradient-to-r from-cyan-400/30 via-blue-400/20 to-transparent" />

              <div className="space-y-4">
                {[
                  ["PRIMARY DOMAIN", "Backend & Intelligent Systems"],
                  ["SPECIALIZATION", "RAG / AI / Automation"],
                  ["ENGINEERING STYLE", "Modular & Scalable"],
                  ["CURRENT FOCUS", "AI Engineering"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <span className="font-mono text-[10px] tracking-widest text-slate-500">
                      {label}
                    </span>
                    <span className="text-xs text-slate-300 sm:text-right">
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <motion.div
                animate={
                  reduceMotion
                    ? {}
                    : { opacity: [0.5, 1, 0.5] }
                }
                transition={{ duration: 3, repeat: Infinity }}
                className="mt-8 flex items-center gap-3 rounded-xl border border-cyan-400/15 bg-cyan-400/5 p-4"
              >
                <Cpu className="h-5 w-5 text-cyan-300" />
                <p className="font-mono text-xs text-cyan-200">
                  INITIALIZING NEXT-GEN SOLUTIONS
                </p>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Side */}
          <div className="space-y-8">
            {/* Specializations */}
            <motion.div
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: 0.1 }}
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-mono text-xs tracking-[0.2em] text-slate-400">
                  CORE SPECIALIZATIONS
                </h3>
                <span className="font-mono text-[10px] text-cyan-400">
                  04 MODULES
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {profileCards.map((card, index) => {
                  const Icon = card.icon;

                  return (
                    <motion.div
                      key={card.title}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.5,
                        delay: index * 0.1,
                      }}
                      whileHover={reduceMotion ? {} : { y: -4, scale: 1.02 }}
                      className="neon-glass neon-border rounded-2xl p-5"
                    >
                      <Icon className={`mb-4 h-6 w-6 ${card.color}`} />

                      <h4 className="text-xs font-bold tracking-wider text-white">
                        {card.title}
                      </h4>

                      <p className="mt-2 text-xs leading-6 text-slate-400">
                        {card.description}
                      </p>

                      <ArrowUpRight className="mt-3 h-4 w-4 text-slate-600" />
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>

            {/* Timeline */}
            <motion.div
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <h3 className="mb-5 font-mono text-xs tracking-[0.2em] text-slate-400">
                BACKGROUND TIMELINE
              </h3>

              <div className="space-y-4">
                {timeline.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <motion.div
                      key={item.title}
                      whileHover={reduceMotion ? {} : { x: 5 }}
                      className="neon-glass neon-border relative rounded-2xl p-5 sm:p-6"
                    >
                      <div className="flex gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/5">
                          <Icon className="h-5 w-5 text-cyan-300" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[9px] tracking-widest text-cyan-400">
                              {item.type}
                            </span>

                            <span className="font-mono text-[10px] text-slate-500">
                              {item.period}
                            </span>
                          </div>

                          <h4 className="text-base font-bold text-white">
                            {item.title}
                          </h4>

                          <p className="mt-1 text-xs text-slate-400">
                            {item.organization}
                          </p>

                          <p className="mt-3 text-xs leading-6 text-slate-500">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
