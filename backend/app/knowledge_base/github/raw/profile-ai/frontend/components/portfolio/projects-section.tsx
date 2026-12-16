
"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  BrainCircuit,
  Bot,
  Database,
  ExternalLink,
  Terminal,
  ShieldCheck,
  Workflow,
  Sparkles,
} from "lucide-react";

type Project = {
  id: string;
  name: string;
  classification: string;
  status: string;
  statusColor: string;
  description: string;
  capabilities: string[];
  technologies: string[];
  icon: typeof BrainCircuit;
  accent: string;
  glow: string;
  githubUrl?: string;
  demoUrl?: string;
};

const projects: Project[] = [
  {
    id: "01",
    name: "PROFILE AI",
    classification: "RAG INTELLIGENCE SYSTEM",
    status: "BACKEND IMPLEMENTED",
    statusColor: "text-green-300 border-green-400/20 bg-green-400/5",
    description:
      "An AI-powered portfolio intelligence system that uses Retrieval-Augmented Generation to answer questions about my profile, technical skills, projects, and professional background.",
    capabilities: [
      "Knowledge retrieval using vector search",
      "Context-aware LLM responses",
      "Portfolio knowledge ingestion",
      "Conversational AI interface",
    ],
    technologies: ["Python", "FastAPI", "RAG", "LLM", "Vector DB"],
    icon: BrainCircuit,
    accent: "text-cyan-300",
    glow: "from-cyan-500/15 via-blue-500/5 to-transparent",
  },
  {
    id: "02",
    name: "AGENTOPS ENTERPRISE",
    classification: "AGENTIC AI PLATFORM",
    status: "FLAGSHIP PROJECT",
    statusColor: "text-purple-300 border-purple-400/20 bg-purple-400/5",
    description:
      "A proposed enterprise-oriented agentic AI operations platform designed to orchestrate intelligent workflows, monitor execution, and coordinate AI agents.",
    capabilities: [
      "Multi-agent workflow orchestration",
      "Execution monitoring and tracing",
      "Tool calling and task routing",
      "Human-in-the-loop controls",
    ],
    technologies: ["Python", "LangGraph", "FastAPI", "LLM", "Docker"],
    icon: Bot,
    accent: "text-purple-300",
    glow: "from-purple-500/15 via-blue-500/5 to-transparent",
  },
  {
    id: "03",
    name: "RECONPILOT AI",
    classification: "AI OPERATIONS ANALYST",
    status: "PLANNED",
    statusColor: "text-amber-300 border-amber-400/20 bg-amber-400/5",
    description:
      "An AI-assisted reconciliation and operations analysis project aimed at comparing data records, identifying discrepancies, and generating actionable summaries.",
    capabilities: [
      "Data reconciliation workflows",
      "Discrepancy identification",
      "Structured analysis reports",
      "LLM-powered explanations",
    ],
    technologies: ["Python", "Pandas", "FastAPI", "RAG", "SQL"],
    icon: Database,
    accent: "text-amber-300",
    glow: "from-amber-500/10 via-orange-500/5 to-transparent",
  },
  {
    id: "04",
    name: "AUTONOMOUS QA AGENT",
    classification: "API TESTING & AUTOMATION",
    status: "PLANNED",
    statusColor: "text-blue-300 border-blue-400/20 bg-blue-400/5",
    description:
      "An AI-driven testing concept for analyzing API specifications, generating test scenarios, executing tests, and summarizing failures.",
    capabilities: [
      "API specification analysis",
      "Automated test case generation",
      "Test execution and validation",
      "Failure analysis and reporting",
    ],
    technologies: ["Python", "Playwright", "FastAPI", "LLM", "Pytest"],
    icon: ShieldCheck,
    accent: "text-blue-300",
    glow: "from-blue-500/15 via-cyan-500/5 to-transparent",
  },
];

function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  const Icon = project.icon;

  return (
    <motion.article
      initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.6,
        delay: reduceMotion ? 0 : index * 0.1,
      }}
      whileHover={reduceMotion ? {} : { y: -7 }}
      className="neon-glass neon-border group relative flex h-full flex-col overflow-hidden rounded-3xl"
    >
      {/* Ambient card glow */}
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${project.glow} opacity-70 transition-opacity duration-500 group-hover:opacity-100`}
      />

      {/* Top accent */}
      <div className="relative flex items-center justify-between border-b border-cyan-400/10 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate-500">
            MISSION_{project.id}
          </span>

          <span className="h-px w-8 bg-cyan-400/20" />
        </div>

        <span
          className={`rounded-full border px-2.5 py-1 font-mono text-[8px] tracking-widest sm:text-[9px] ${project.statusColor}`}
        >
          {project.status}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col p-5 sm:p-6">
        {/* Project Icon */}
        <div className="mb-6 flex items-center justify-between">
          <motion.div
            whileHover={reduceMotion ? {} : { rotate: 8, scale: 1.08 }}
            className={`flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-slate-950/50 ${project.accent}`}
          >
            <Icon className="h-7 w-7" />
          </motion.div>

          <div className="flex items-center gap-2 font-mono text-[9px] tracking-widest text-slate-600">
            <Sparkles className="h-3.5 w-3.5" />
            PROJECT FILE
          </div>
        </div>

        {/* Title */}
        <p className="mb-3 font-mono text-[9px] tracking-[0.2em] text-cyan-400/70">
          {project.classification}
        </p>

        <h3 className="text-xl font-black tracking-tight text-white sm:text-2xl">
          {project.name}
        </h3>

        {/* Description */}
        <p className="mt-4 text-xs leading-6 text-slate-400 sm:text-sm sm:leading-7">
          {project.description}
        </p>

        {/* Capabilities */}
        <div className="mt-6">
          <p className="mb-3 font-mono text-[9px] tracking-[0.2em] text-slate-500">
            CORE CAPABILITIES
          </p>

          <ul className="space-y-2.5">
            {project.capabilities.map((capability) => (
              <li
                key={capability}
                className="flex items-start gap-2.5 text-xs text-slate-400"
              >
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
                {capability}
              </li>
            ))}
          </ul>
        </div>

        {/* Technology Tags */}
        <div className="mt-6 flex flex-wrap gap-2">
          {project.technologies.map((technology) => (
            <span
              key={technology}
              className="rounded-lg border border-slate-700/50 bg-slate-950/40 px-2.5 py-1.5 font-mono text-[9px] tracking-wider text-slate-400 transition-colors group-hover:border-cyan-400/20 group-hover:text-cyan-200"
            >
              {technology}
            </span>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-auto flex gap-3 border-t border-slate-700/30 pt-6">
          {project.githubUrl ? (
            <motion.a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={reduceMotion ? {} : { scale: 1.03 }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-3 py-3 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/10"
            >
              SOURCE CODE
            </motion.a>
          ) : (
            <div className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700/30 bg-slate-950/30 px-3 py-3 text-xs text-slate-600">
              <Terminal className="h-4 w-4" />
              SOURCE CODE
            </div>
          )}

          {project.demoUrl ? (
            <motion.a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={reduceMotion ? {} : { scale: 1.03 }}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-3 text-xs font-bold text-white"
            >
              <ExternalLink className="h-4 w-4" />
              LIVE DEMO
            </motion.a>
          ) : (
            <div className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-700/30 bg-slate-950/30 px-3 py-3 text-xs text-slate-600">
              <ArrowUpRight className="h-4 w-4" />
              LIVE DEMO
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function ProjectsSection() {
  return (
    <section
      id="projects"
      className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-10 lg:py-32"
    >
      {/* Background effects */}
      <div className="pointer-events-none absolute left-0 top-1/4 h-80 w-80 rounded-full bg-cyan-500/10 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-blue-500/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mb-12"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-cyan-400" />

            <span className="font-mono text-xs tracking-[0.3em] text-cyan-300">
              03 / MISSION CONTROL
            </span>
          </div>

          <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            FEATURED{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              PROJECTS
            </span>
          </h2>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
            Engineering intelligent systems through practical projects,
            backend development, AI integration, and automation.
          </p>
        </motion.div>

        {/* Mission Dashboard */}
        <div className="neon-glass mb-8 flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/5">
              <Workflow className="h-5 w-5 text-cyan-300" />
            </div>

            <div>
              <p className="font-mono text-xs tracking-widest text-white">
                PROJECT DEPLOYMENT CENTER
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Portfolio engineering initiatives
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />

            <span className="font-mono text-[10px] tracking-widest text-cyan-300">
              {projects.length} MISSIONS REGISTERED
            </span>
          </div>
        </div>

        {/* Project Cards */}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.03] p-5 sm:flex-row sm:items-center sm:p-6"
        >
          <div>
            <p className="font-mono text-xs tracking-widest text-cyan-300">
              MORE PROJECTS IN DEVELOPMENT
            </p>

            <p className="mt-2 text-xs leading-6 text-slate-500">
              New engineering missions will be added as the portfolio evolves.
            </p>
          </div>

          <a
            href="#ai-assistant"
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/5 px-4 py-3 text-xs font-semibold text-cyan-300 transition-colors hover:bg-cyan-400/10"
          >
            EXPLORE WITH AI
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
