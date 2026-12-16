
"use client";

import { motion, useReducedMotion } from "motion/react";
import { useCallback } from "react";
import {
  ArrowUpRight,
  BrainCircuit,
  ExternalLink,
  Terminal,
  Workflow,
  Sparkles,
} from "lucide-react";
import { getProjectSkills, getProjects } from "@/lib/api/projects";
import ApiState from "@/components/ui/api-state";
import { useApiResource } from "@/lib/use-api-resource";
import type { Project } from "@/types";

const loadProjects = () => getProjects({ limit: 100 });

function getStatusClass(status: string) {
  const normalized = status.toLowerCase();
  if (normalized === "completed" || normalized === "active") {
    return "text-green-300 border-green-400/20 bg-green-400/5";
  }
  if (normalized === "planned") {
    return "text-amber-300 border-amber-400/20 bg-amber-400/5";
  }
  return "text-cyan-300 border-cyan-400/20 bg-cyan-400/5";
}

function ProjectCard({
  project,
  index,
}: {
  project: Project;
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  const loadProjectSkills = useCallback(
    () => getProjectSkills(project.id),
    [project.id],
  );
  const projectSkills = useApiResource(loadProjectSkills);
  const Icon = BrainCircuit;
  const ordinal = String(index + 1).padStart(2, "0");
  const status = project.status.replace(/_/g, " ").toUpperCase();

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
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-500/15 via-blue-500/5 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* Top accent */}
      <div className="relative flex items-center justify-between border-b border-cyan-400/10 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-slate-500">MISSION_{ordinal}</span>

          <span className="h-px w-8 bg-cyan-400/20" />
        </div>

        <span
          className={`rounded-full border px-2.5 py-1 font-mono text-[8px] tracking-widest sm:text-[9px] ${getStatusClass(project.status)}`}
        >
          {status}
        </span>
      </div>

      <div className="relative flex flex-1 flex-col p-5 sm:p-6">
        {/* Project Icon */}
        <div className="mb-6 flex items-center justify-between">
          <motion.div
            whileHover={reduceMotion ? {} : { rotate: 8, scale: 1.08 }}
            className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-slate-950/50 text-cyan-300"
          >
            <Icon className="h-7 w-7" />
          </motion.div>

          <div className="flex items-center gap-2 font-mono text-[9px] tracking-widest text-slate-600">
            <Sparkles className="h-3.5 w-3.5" />
            PROJECT FILE
          </div>
        </div>

        {/* Title */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-black tracking-tight text-white sm:text-2xl">
            {project.title}
          </h3>
          {project.featured && (
            <span className="shrink-0 rounded-full border border-purple-400/20 bg-purple-400/5 px-2 py-1 font-mono text-[8px] tracking-widest text-purple-300">
              FEATURED
            </span>
          )}
        </div>

        {/* Description */}
        <p className="mt-3 text-xs font-medium leading-6 text-cyan-100/80 sm:text-sm">
          {project.summary}
        </p>
        <p className="mt-2 text-xs leading-6 text-slate-400 sm:text-sm sm:leading-7">
          {project.description}
        </p>

        <p className="mt-5 font-mono text-[9px] tracking-widest text-slate-600">
          RECORD_{project.id} / {project.slug}
        </p>
        {projectSkills.status === "success" &&
          projectSkills.data.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {projectSkills.data.map((skill) => (
                <span
                  key={skill.id}
                  className="rounded-lg border border-slate-700/50 bg-slate-950/40 px-2.5 py-1.5 font-mono text-[9px] tracking-wider text-slate-400"
                >
                  {skill.name}
                </span>
              ))}
            </div>
          )}
        {projectSkills.status === "error" && (
          <div className="mt-3 flex items-center gap-2 text-[10px] text-amber-300">
            <span role="status">Project skills could not be loaded.</span>
            <button
              type="button"
              onClick={projectSkills.retry}
              className="underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        )}
        {projectSkills.status === "loading" && (
          <p role="status" className="mt-3 text-[10px] text-slate-500">
            Loading linked skills...
          </p>
        )}

        {/* Action Buttons */}
        <div className="mt-auto flex gap-3 border-t border-slate-700/30 pt-6">
          {project.repository_url ? (
            <motion.a
              href={project.repository_url}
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

          {project.live_url ? (
            <motion.a
              href={project.live_url}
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
  const projectsState = useApiResource(loadProjects);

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
            PORTFOLIO{" "}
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
              {projectsState.status === "success"
                ? `${projectsState.data.length} MISSIONS REGISTERED`
                : "SYNCING PROJECT RECORDS"}
            </span>
          </div>
        </div>

        {/* Project Cards */}
        {projectsState.status === "loading" && (
          <ApiState status="loading" />
        )}
        {projectsState.status === "error" && (
          <ApiState
            status="error"
            message={projectsState.message}
            onRetry={projectsState.retry}
          />
        )}
        {projectsState.status === "success" &&
          (projectsState.data.length === 0 ? (
            <div className="neon-glass rounded-2xl p-8 text-center text-sm text-slate-400">
              No project records are available yet.
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {projectsState.data.map((project, index) => (
                <ProjectCard key={project.id} project={project} index={index} />
              ))}
            </div>
          ))}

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
