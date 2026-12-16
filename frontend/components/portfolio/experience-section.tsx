"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, BriefcaseBusiness, Cpu } from "lucide-react";
import ApiState from "@/components/ui/api-state";
import { getExperiences } from "@/lib/api/experience";
import { useApiResource } from "@/lib/use-api-resource";
import type { Experience } from "@/types";

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        month: "short",
        year: "numeric",
      }).format(date);
}

function formatPeriod(experience: Experience) {
  const start = formatDate(experience.start_date);
  const end = experience.is_current
    ? "CURRENT"
    : experience.end_date
      ? formatDate(experience.end_date)
      : "END DATE NOT SET";
  return `${start} — ${end}`;
}

export default function ExperienceSection() {
  const reduceMotion = useReducedMotion();
  const state = useApiResource(getExperiences);
  const experiences = state.status === "success" ? state.data : [];
  const currentRoles = experiences.filter((item) => item.is_current).length;

  return (
    <section
      id="experience"
      className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-10 lg:py-32"
    >
      <div className="pointer-events-none absolute left-0 top-1/4 h-80 w-80 rounded-full bg-cyan-500/10 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-purple-500/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mb-14"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-10 bg-cyan-400" />
            <span className="font-mono text-xs tracking-[0.3em] text-cyan-300">
              04 / CAREER LOG
            </span>
          </div>

          <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            EXPERIENCE{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              TIMELINE
            </span>
          </h2>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
            Professional roles and work history from the portfolio database.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="neon-glass mb-12 flex flex-col gap-5 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/5">
              <Cpu className="h-6 w-6 text-cyan-300" />
            </div>
            <div>
              <p className="font-mono text-xs tracking-widest text-white">
                CAREER DATABASE
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {state.status === "success"
                  ? `${experiences.length} records loaded`
                  : "Synchronizing career records"}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <span className="rounded-full border border-cyan-400/15 bg-cyan-400/5 px-3 py-2 font-mono text-[10px] text-cyan-300">
              {currentRoles.toString().padStart(2, "0")} CURRENT
            </span>
            <span className="rounded-full border border-purple-400/15 bg-purple-400/5 px-3 py-2 font-mono text-[10px] text-purple-300">
              {experiences.length.toString().padStart(2, "0")} RECORDS
            </span>
          </div>
        </motion.div>

        {state.status === "loading" && <ApiState status="loading" />}
        {state.status === "error" && (
          <ApiState
            status="error"
            message={state.message}
            onRetry={state.retry}
          />
        )}
        {state.status === "success" &&
          (experiences.length === 0 ? (
            <div className="neon-glass rounded-2xl p-8 text-center text-sm text-slate-400">
              No experience records are available yet.
            </div>
          ) : (
            <div className="relative">
              <div className="absolute bottom-5 left-[19px] top-5 w-px bg-gradient-to-b from-cyan-400/60 via-blue-400/30 to-purple-400/10 sm:left-1/2 sm:-translate-x-1/2" />
              <div className="space-y-8 sm:space-y-12">
                {experiences.map((item, index) => {
                  const isLeft = index % 2 === 0;
                  return (
                    <motion.div
                      key={item.id}
                      initial={
                        reduceMotion ? { opacity: 1 } : { opacity: 0, y: 35 }
                      }
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.6,
                        delay: reduceMotion ? 0 : index * 0.08,
                      }}
                      className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-4 sm:grid-cols-[1fr_50px_1fr] sm:gap-5"
                    >
                      <div className="relative z-10 flex justify-center sm:col-start-2 sm:row-start-1">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/40 bg-[#050914] sm:h-12 sm:w-12">
                          <span className="font-mono text-[10px] text-cyan-300">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>
                      </div>

                      <motion.article
                        whileHover={reduceMotion ? {} : { y: -4 }}
                        className={`neon-glass neon-border group relative min-w-0 rounded-2xl p-5 sm:p-6 ${
                          isLeft
                            ? "sm:col-start-1 sm:row-start-1"
                            : "sm:col-start-3 sm:row-start-1"
                        }`}
                      >
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-full border border-cyan-400/15 bg-cyan-400/5 px-3 py-1 font-mono text-[9px] tracking-widest text-cyan-300">
                            {(item.employment_type || "EXPERIENCE").toUpperCase()}
                          </span>
                          {item.is_current && (
                            <span className="flex items-center gap-2 font-mono text-[9px] tracking-widest text-green-300">
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400" />
                              ACTIVE
                            </span>
                          )}
                        </div>

                        <div className="mb-5 flex items-start gap-4">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/5">
                            <BriefcaseBusiness className="h-5 w-5 text-cyan-300" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-base font-bold leading-6 text-white sm:text-lg">
                              {item.role}
                            </h3>
                            <p className="mt-1 text-xs text-cyan-200/80">
                              {item.company}
                            </p>
                          </div>
                        </div>

                        <div className="mb-5 flex flex-wrap gap-2">
                          <span className="rounded-lg border border-slate-700/40 bg-slate-950/40 px-3 py-2 font-mono text-[9px] tracking-wider text-slate-400">
                            {formatPeriod(item)}
                          </span>
                          {item.location && (
                            <span className="rounded-lg border border-slate-700/40 bg-slate-950/40 px-3 py-2 font-mono text-[9px] tracking-wider text-slate-400">
                              {item.location}
                            </span>
                          )}
                        </div>

                        <p className="text-xs leading-6 text-slate-400 sm:text-sm sm:leading-7">
                          {item.description}
                        </p>
                        <div className="mt-5 flex items-center justify-between border-t border-slate-700/30 pt-5">
                          <span className="font-mono text-[9px] tracking-widest text-slate-600">
                            RECORD_{item.id}
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-slate-600 transition-colors group-hover:text-cyan-300" />
                        </div>
                      </motion.article>

                      <div
                        className={`hidden sm:block ${
                          isLeft
                            ? "sm:col-start-3 sm:row-start-1"
                            : "sm:col-start-1 sm:row-start-1"
                        }`}
                      />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
      </div>
    </section>
  );
}
