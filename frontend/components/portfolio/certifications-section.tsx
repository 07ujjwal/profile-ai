"use client";

import { motion, useReducedMotion } from "motion/react";
import { Award, ExternalLink } from "lucide-react";
import ApiState from "@/components/ui/api-state";
import { getCertifications } from "@/lib/api/certifications";
import { useApiResource } from "@/lib/use-api-resource";

function formatDate(value: string | null) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en", {
        month: "short",
        year: "numeric",
      }).format(date);
}

export default function CertificationsSection() {
  const reduceMotion = useReducedMotion();
  const state = useApiResource(getCertifications);

  return (
    <section
      id="certifications"
      className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-10 lg:py-28"
    >
      <div className="pointer-events-none absolute left-0 top-1/3 h-72 w-72 rounded-full bg-purple-500/10 blur-[120px]" />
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
              VERIFIED CREDENTIALS
            </span>
          </div>
          <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            CERTIFICATIONS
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
              No certification records are available yet.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {state.data.map((record, index) => {
                const issueDate = formatDate(record.issue_date);
                const expiryDate = formatDate(record.expiry_date);
                return (
                  <motion.article
                    key={record.id}
                    initial={
                      reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }
                    }
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: reduceMotion ? 0 : index * 0.06,
                    }}
                    className="neon-glass neon-border flex h-full flex-col rounded-2xl p-5"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/5">
                        <Award className="h-5 w-5 text-cyan-300" />
                      </div>
                      {issueDate && (
                        <span className="font-mono text-[10px] text-slate-500">
                          {issueDate}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white">
                      {record.name}
                    </h3>
                    <p className="mt-2 text-sm text-cyan-200/80">
                      {record.issuer}
                    </p>
                    {record.credential_id && (
                      <p className="mt-3 break-all font-mono text-[10px] text-slate-500">
                        ID: {record.credential_id}
                      </p>
                    )}
                    {expiryDate && (
                      <p className="mt-2 text-xs text-slate-500">
                        Expires {expiryDate}
                      </p>
                    )}
                    {record.credential_url && (
                      <a
                        href={record.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-auto inline-flex items-center gap-2 pt-5 text-xs font-semibold text-cyan-300 transition hover:text-cyan-100"
                      >
                        VIEW CREDENTIAL
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </motion.article>
                );
              })}
            </div>
          ))}
      </div>
    </section>
  );
}
