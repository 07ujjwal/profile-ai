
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

type Skill = {
  name: string;
  category: string;
  level: number;
  description: string;
  icon: string;
};

const categories = [
  "ALL",
  "BACKEND",
  "AI / ML",
  "DATABASE",
  "AUTOMATION",
  "TOOLS",
];

const skills: Skill[] = [
  {
    name: "Python",
    category: "BACKEND",
    level: 85,
    description: "Backend logic, scripting, OOP",
    icon: "PY",
  },
  {
    name: "FastAPI",
    category: "BACKEND",
    level: 75,
    description: "REST APIs, async applications",
    icon: "FA",
  },
  {
    name: "SQL",
    category: "BACKEND",
    level: 75,
    description: "Queries, joins, data modeling",
    icon: "DB",
  },
  {
    name: "Node.js",
    category: "BACKEND",
    level: 65,
    description: "Server-side JavaScript",
    icon: "NJ",
  },
  {
    name: "LangChain",
    category: "AI / ML",
    level: 65,
    description: "LLM applications and chains",
    icon: "LC",
  },
  {
    name: "RAG",
    category: "AI / ML",
    level: 70,
    description: "Retrieval augmented generation",
    icon: "RG",
  },
  {
    name: "LangGraph",
    category: "AI / ML",
    level: 55,
    description: "Agent workflows and state graphs",
    icon: "LG",
  },
  {
    name: "LLM Integration",
    category: "AI / ML",
    level: 60,
    description: "Model APIs and prompt design",
    icon: "AI",
  },
  {
    name: "MySQL",
    category: "DATABASE",
    level: 75,
    description: "Relational database management",
    icon: "MY",
  },
  {
    name: "MongoDB",
    category: "DATABASE",
    level: 65,
    description: "NoSQL and document storage",
    icon: "MG",
  },
  {
    name: "Vector DB",
    category: "DATABASE",
    level: 60,
    description: "Semantic search and embeddings",
    icon: "VD",
  },
  {
    name: "Blue Prism",
    category: "AUTOMATION",
    level: 80,
    description: "Enterprise RPA workflows",
    icon: "BP",
  },
  {
    name: "Playwright",
    category: "AUTOMATION",
    level: 60,
    description: "Browser automation and testing",
    icon: "PW",
  },
  {
    name: "Docker",
    category: "TOOLS",
    level: 60,
    description: "Containerization and deployment",
    icon: "DK",
  },
  {
    name: "Git / GitHub",
    category: "TOOLS",
    level: 75,
    description: "Version control and collaboration",
    icon: "GH",
  },
  {
    name: "Postman",
    category: "TOOLS",
    level: 70,
    description: "API development and testing",
    icon: "PM",
  },
];

const categoryIcons: Record<string, typeof Code2> = {
  BACKEND: Server,
  "AI / ML": BrainCircuit,
  DATABASE: Database,
  AUTOMATION: Workflow,
  TOOLS: Wrench,
};

export default function SkillsSection() {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const reduceMotion = useReducedMotion();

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
            { value: "16+", label: "TECHNOLOGIES" },
            { value: "05", label: "DOMAINS" },
            { value: "AI", label: "CORE DIRECTION" },
            { value: "01", label: "ENGINEERING MINDSET" },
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
                {category}
              </button>
            );
          })}
        </div>

        {/* Skills Grid */}
        <motion.div
          layout
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredSkills.map((skill, index) => {
              const CategoryIcon =
                categoryIcons[skill.category] ?? Layers;

              return (
                <motion.div
                  key={skill.name}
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
                  {/* Card Header */}
                  <div className="mb-5 flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/5 font-mono text-sm font-bold text-cyan-300 transition-all group-hover:border-cyan-400/50 group-hover:bg-cyan-400/10">
                      {skill.icon}
                    </div>

                    <CategoryIcon className="h-4 w-4 text-slate-600 transition-colors group-hover:text-cyan-400" />
                  </div>

                  <h3 className="text-base font-bold text-white">
                    {skill.name}
                  </h3>

                  <p className="mt-2 min-h-10 text-xs leading-5 text-slate-500">
                    {skill.description}
                  </p>

                  {/* Proficiency */}
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[9px] tracking-widest text-slate-500">
                        PROFICIENCY
                      </span>

                      <span className="font-mono text-xs text-cyan-300">
                        {skill.level}%
                      </span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${skill.level}%` }}
                        viewport={{ once: true }}
                        transition={{
                          duration: 1,
                          delay: reduceMotion ? 0 : 0.2,
                          ease: "easeOut",
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-400 shadow-[0_0_10px_rgba(34,211,238,0.4)]"
                      />
                    </div>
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

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-10 flex items-center gap-3 rounded-xl border border-cyan-400/10 bg-cyan-400/[0.03] p-4"
        >
          <Code2 className="h-5 w-5 shrink-0 text-cyan-300" />

          <p className="text-xs leading-6 text-slate-500">
            <span className="text-cyan-300">SYSTEM NOTE:</span> Skill levels
            represent self-assessed proficiency and will evolve as I build more
            projects and deepen my engineering expertise.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
