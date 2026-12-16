"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import ApiState from "@/components/ui/api-state";
import { getEducation } from "@/lib/api/education";
import { useApiResource } from "@/lib/use-api-resource";
import type { Education } from "@/types";

const formatDate = (value: string | null) => {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        month: "short",
        year: "numeric",
      }).format(date);
};

function getEducationPeriod(record: Education) {
  const start = formatDate(record.start_date);
  const end = formatDate(record.end_date);
  if (start && end) return `${start} — ${end}`;
  return start || end;
}

export default function EducationSection() {
  const reduceMotion = useReducedMotion();
  const state = useApiResource(getEducation);

  return (
    <section
      id="education"
      className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-10 lg:py-28"
    >
      <div className="pointer-events-none absolute right-0 top-1/4 h-72 w-72 rounded-full bg-blue-500/10 blur-[120px]" />
      <div className="relative mx-auto max-w-7xl">
        <motion.div
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-10 bg-cyan-400" />
            <span className="font-mono text-xs tracking-[0.3em] text-cyan-300">
              ACADEMIC RECORDS
            </span>
          </div>
          <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            EDUCATION
          </h2>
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
          (state.data.length === 0 ? (
            <div className="neon-glass rounded-2xl p-8 text-center text-sm text-slate-400">
              No education records are available yet.
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {state.data.map((record, index) => {
                const period = getEducationPeriod(record);
                return (
                  <motion.article
                    key={record.id}
                    initial={
                      reduceMotion ? { opacity: 1 } : { opacity: 0, y: 25 }
                    }
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.5,
                      delay: reduceMotion ? 0 : index * 0.08,
                    }}
                    className="neon-glass neon-border rounded-2xl p-6 sm:p-7"
                  >
                    <div className="mb-5 flex items-start justify-between gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/5">
                        <GraduationCap className="h-6 w-6 text-cyan-300" />
                      </div>
                      {period && (
                        <span className="rounded-lg border border-slate-700/40 bg-slate-950/40 px-3 py-2 font-mono text-[9px] tracking-wider text-slate-400">
                          {period}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-white">
                      {record.degree}
                    </h3>
                    <p className="mt-2 text-sm text-cyan-200/80">
                      {record.institution}
                    </p>
                    {record.field_of_study && (
                      <p className="mt-2 text-xs text-slate-400">
                        {record.field_of_study}
                      </p>
                    )}
                    {record.description && (
                      <p className="mt-4 text-sm leading-6 text-slate-400">
                        {record.description}
                      </p>
                    )}
                    {record.grade && (
                      <div className="mt-5 flex items-center justify-between border-t border-slate-700/30 pt-4">
                        <span className="font-mono text-[9px] tracking-widest text-slate-500">
                          GRADE
                        </span>
                        <span className="font-mono text-xs text-cyan-300">
                          {record.grade}
                        </span>
                      </div>
                    )}
                    <ArrowUpRight className="ml-auto mt-4 h-4 w-4 text-slate-600" />
                  </motion.article>
                );
              })}
            </div>
          ))}
      </div>
    </section>
  );
}
