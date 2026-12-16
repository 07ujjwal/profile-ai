
"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Code2,
  BrainCircuit,
  Database,
  Workflow,
  Server,
  Wrench,
  Layers,
  Sparkles,
} from "lucide-react";
import { getSkills } from "@/lib/api/skills";
import ApiState from "@/components/ui/api-state";
import { useApiResource } from "@/lib/use-api-resource";
import type { Skill } from "@/types";

const loadSkills = () => getSkills({ limit: 200 });

function getCategoryIcon(category: string) {
  const normalized = category.toLowerCase();
  if (normalized.includes("ai") || normalized.includes("ml")) {
    return BrainCircuit;
  }
  if (normalized.includes("data") || normalized.includes("database")) {
    return Database;
  }
  if (normalized.includes("automation")) {
    return Workflow;
  }
  if (normalized.includes("tool")) {
    return Wrench;
  }
  if (normalized.includes("backend") || normalized.includes("server")) {
    return Server;
  }
  return Layers;
}

function getSkillInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getProficiencyPercent(proficiency: string | null) {
  if (!proficiency || !/^\d{1,3}%?$/.test(proficiency.trim())) {
    return null;
  }
  const value = Number(proficiency.replace("%", ""));
  return value >= 0 && value <= 100 ? value : null;
}

export default function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const reduceMotion = useReducedMotion();
  const skillsState = useApiResource(loadSkills);
  const skills = skillsState.status === "success" ? skillsState.data : [];
  const categories = [
    "ALL",
    ...Array.from(new Set(skills.map((skill) => skill.category))).sort(),
  ];

  const filteredSkills =
    activeCategory === "ALL"
      ? skills
      : skills.filter((skill) => skill.category === activeCategory);

  return (
    <section
      id="skills"
      className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-10 lg:py-32"
    >
      {/* Ambient effects */}
      <div className="pointer-events-none absolute left-1/3 top-0 h-72 w-72 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-purple-500/10 blur-[120px]" />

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
              02 / TECHNICAL ARSENAL
            </span>
          </div>

          <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            MY{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              SKILLS
            </span>
          </h2>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base sm:leading-8">
            Technologies and tools I use to build backend systems, intelligent
            applications, and enterprise automation solutions.
          </p>
        </motion.div>

        {/* Summary HUD */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="neon-glass mb-10 grid grid-cols-2 gap-4 rounded-2xl p-5 sm:grid-cols-4 sm:p-6"
        >
          {[
            { value: String(skills.length).padStart(2, "0"), label: "SKILLS" },
            {
              value: String(
                new Set(skills.map((skill) => skill.category)).size,
              ).padStart(2, "0"),
              label: "CATEGORIES",
            },
            { value: "API", label: "DATA SOURCE" },
            { value: "LIVE", label: "PORTFOLIO DATA" },
          ].map((item, index) => (
            <div
              key={item.label}
              className={`text-center ${
                index > 1 ? "border-t border-cyan-400/10 pt-4 sm:border-t-0 sm:pt-0" : ""
              }`}
            >
              <p className="text-2xl font-black text-cyan-300 sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-2 font-mono text-[9px] tracking-widest text-slate-500 sm:text-[10px]">
                {item.label}
              </p>
            </div>
          ))}
        </motion.div>

        {/* Category Filters */}
        <div className="mb-8 flex gap-2 overflow-x-auto pb-3">
          {categories.map((category) => {
            const isActive = activeCategory === category;

            return (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`relative shrink-0 rounded-xl border px-4 py-3 font-mono text-[10px] tracking-widest transition-all sm:px-5 ${
                  isActive
                    ? "border-cyan-400/50 bg-cyan-400/10 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.08)]"
                    : "border-slate-700/50 bg-slate-900/50 text-slate-500 hover:border-cyan-400/20 hover:text-slate-300"
                }`}
              >
                {category === "ALL" ? category : category.toUpperCase()}
              </button>
            );
          })}
        </div>

        {/* Skills Grid */}
        {skillsState.status === "loading" && <ApiState status="loading" />}
        {skillsState.status === "error" && (
          <ApiState
            status="error"
            message={skillsState.message}
            onRetry={skillsState.retry}
          />
        )}
        {skillsState.status === "success" && (
          filteredSkills.length === 0 ? (
            <div className="neon-glass rounded-2xl p-8 text-center text-sm text-slate-400">
              {skills.length === 0
                ? "No skill records are available yet."
                : "No skills match this category."}
            </div>
          ) : (
            <motion.div
              layout
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              <AnimatePresence mode="popLayout">
                {filteredSkills.map((skill: Skill, index) => {
                  const CategoryIcon = getCategoryIcon(skill.category);
                  const proficiencyPercent = getProficiencyPercent(skill.proficiency);

                  return (
                    <motion.div
                      key={skill.id}
                      layout
                      initial={
                        reduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 25, scale: 0.95 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{
                        duration: 0.35,
                        delay: reduceMotion ? 0 : index * 0.04,
                      }}
                      whileHover={reduceMotion ? {} : { y: -5 }}
                      className="neon-glass neon-border group rounded-2xl p-5"
                    >
                      <div className="mb-5 flex items-start justify-between">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/5 font-mono text-sm font-bold text-cyan-300 transition-all group-hover:border-cyan-400/50 group-hover:bg-cyan-400/10">
                          {getSkillInitials(skill.name)}
                        </div>
                        <CategoryIcon className="h-4 w-4 text-slate-600 transition-colors group-hover:text-cyan-400" />
                      </div>

                      <h3 className="text-base font-bold text-white">
                        {skill.name}
                      </h3>

                      <div className="mt-5">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="font-mono text-[9px] tracking-widest text-slate-500">
                            PROFICIENCY
                          </span>
                          <span className="font-mono text-xs text-cyan-300">
                            {skill.proficiency || "NOT SPECIFIED"}
                          </span>
                        </div>
                        {proficiencyPercent !== null && (
                          <div
                            className="h-1.5 overflow-hidden rounded-full bg-slate-800"
                            aria-label={`${proficiencyPercent}% proficiency`}
                          >
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${proficiencyPercent}%` }}
                              viewport={{ once: true }}
                              transition={{
                                duration: 1,
                                delay: reduceMotion ? 0 : 0.2,
                                ease: "easeOut",
                              }}
                              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-400 shadow-[0_0_10px_rgba(34,211,238,0.4)]"
                            />
                          </div>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-700/30 pt-4">
                        <span className="font-mono text-[9px] tracking-widest text-slate-600">
                          {skill.category}
                        </span>
                        <Sparkles className="h-3.5 w-3.5 text-cyan-400/40 transition-colors group-hover:text-cyan-300" />
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )
        )}

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-10 flex items-center gap-3 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.03] p-4"
        >
          <Code2 className="h-5 w-5 shrink-0 text-cyan-300" />

          <p className="text-xs leading-6 text-slate-500">
            <span className="text-cyan-300">SYSTEM NOTE:</span> Skill names,
            categories, and proficiency values are loaded from the portfolio API.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
