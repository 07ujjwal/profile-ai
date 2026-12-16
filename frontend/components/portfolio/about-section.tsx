
"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  User,
  BrainCircuit,
  Code2,
  Database,
  Workflow,
  ArrowUpRight,
  Cpu,
} from "lucide-react";
import ApiState from "@/components/ui/api-state";
import { getSkills } from "@/lib/api/skills";
import { useApiResource } from "@/lib/use-api-resource";
import type { Skill } from "@/types";

const loadSkills = () => getSkills({ limit: 200 });

function getCategoryPresentation(category: string) {
  const normalized = category.toLowerCase();
  if (normalized.includes("ai") || normalized.includes("ml")) {
    return { icon: BrainCircuit, color: "text-blue-300" };
  }
  if (normalized.includes("data") || normalized.includes("database")) {
    return { icon: Database, color: "text-teal-300" };
  }
  if (normalized.includes("automation")) {
    return { icon: Workflow, color: "text-purple-300" };
  }
  if (normalized.includes("backend") || normalized.includes("server")) {
    return { icon: Code2, color: "text-cyan-300" };
  }
  return { icon: Cpu, color: "text-cyan-300" };
}

export default function AboutSection() {
  const reduceMotion = useReducedMotion();
  const skillsState = useApiResource(loadSkills);
  const skills = skillsState.status === "success" ? skillsState.data : [];
  const categories = Array.from(
    new Set(skills.map((skill) => skill.category)),
  );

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
                  ["SPECIALIZATION", categories.join(" / ") || "—"],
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
                  {String(categories.length).padStart(2, "0")} MODULES
                </span>
              </div>

              {skillsState.status === "loading" && (
                <ApiState status="loading" />
              )}
              {skillsState.status === "error" && (
                <ApiState
                  status="error"
                  message={skillsState.message}
                  onRetry={skillsState.retry}
                />
              )}
              {skillsState.status === "success" &&
                (categories.length === 0 ? (
                  <div className="neon-glass rounded-2xl p-5 text-sm text-slate-400">
                    No skill categories are available yet.
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {categories.map((category, index) => {
                      const presentation = getCategoryPresentation(category);
                      const Icon = presentation.icon;
                      const names = skills
                        .filter((skill: Skill) => skill.category === category)
                        .map((skill) => skill.name);
                      return (
                        <motion.div
                          key={category}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{
                            duration: 0.5,
                            delay: index * 0.1,
                          }}
                          whileHover={
                            reduceMotion ? {} : { y: -4, scale: 1.02 }
                          }
                          className="neon-glass neon-border rounded-2xl p-5"
                        >
                          <Icon
                            className={`mb-4 h-6 w-6 ${presentation.color}`}
                          />
                          <h4 className="text-xs font-bold tracking-wider text-white">
                            {category.toUpperCase()}
                          </h4>
                          <p className="mt-2 text-xs leading-6 text-slate-400">
                            {names.join(", ")}
                          </p>
                          <ArrowUpRight className="mt-3 h-4 w-4 text-slate-600" />
                        </motion.div>
                      );
                    })}
                  </div>
                ))}
            </motion.div>

            {/* Career and education navigation */}
            <motion.div
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <h3 className="mb-5 font-mono text-xs tracking-[0.2em] text-slate-400">
                EXPLORE RECORDS
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: "PROFESSIONAL EXPERIENCE", href: "#experience" },
                  { label: "EDUCATION", href: "#education" },
                  { label: "CERTIFICATIONS", href: "#certifications" },
                ].map((item) => (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    whileHover={reduceMotion ? {} : { y: -3 }}
                    className="neon-glass neon-border flex items-center justify-between gap-3 rounded-xl p-4 text-xs font-mono tracking-wider text-slate-300 transition-colors hover:text-cyan-300"
                  >
                    {item.label}
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-cyan-400" />
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
