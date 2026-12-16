
"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  BriefcaseBusiness,
  GraduationCap,
  Code2,
  Workflow,
  ShieldCheck,
  ArrowUpRight,
  Cpu,
  BrainCircuit,
} from "lucide-react";

type Experience = {
  id: string;
  type: "WORK" | "INTERNSHIP" | "EDUCATION";
  role: string;
  organization: string;
  period: string;
  location: string;
  description: string;
  achievements: string[];
  technologies: string[];
  icon: typeof BriefcaseBusiness;
  status?: string;
};

const experiences: Experience[] = [
  {
    id: "01",
    type: "WORK",
    role: "Agentic AI and RPA Developer",
    organization: "Wipro",
    period: "CURRENT",
    location: "Bengaluru, India",
    description:
      "Working on enterprise automation and intelligent automation solutions, combining RPA workflows with AI-oriented development and application integrations.",
    achievements: [
      "Developing and supporting enterprise automation workflows",
      "Working with process logic, work queues, and exception handling",
      "Exploring AI integration within enterprise automation solutions",
    ],
    technologies: [
      "Python",
      "Blue Prism",
      "RPA",
      "Agentic AI",
      "API Integration",
    ],
    icon: BrainCircuit,
    status: "ACTIVE",
  },
  {
    id: "02",
    type: "INTERNSHIP",
    role: "Full Stack Development Intern",
    organization: "AgencyMart",
    period: "JAN 2025 — APR 2025",
    location: "Remote",
    description:
      "Worked on a B2B digital marketplace platform connecting businesses with agencies. Contributed to backend APIs, frontend features, and marketplace functionality.",
    achievements: [
      "Developed features for business and agency management",
      "Worked on agency validation, activation, and dashboards",
      "Implemented requirement and proposal management functionality",
      "Contributed to authentication and role-based access workflows",
    ],
    technologies: [
      "FastAPI",
      "SQLAlchemy",
      "PostgreSQL",
      "React.js",
      "JWT",
    ],
    icon: Code2,
  },
  {
    id: "03",
    type: "INTERNSHIP",
    role: "Software Engineer Intern",
    organization: "Flipr Innovation Labs Pvt. Ltd.",
    period: "APR 2024 — JUL 2024",
    location: "Remote",
    description:
      "Worked on an educational platform with user authentication, authorization, content management, and backend development.",
    achievements: [
      "Developed features for creating, consuming, and rating educational content",
      "Implemented email-based two-factor authentication",
      "Worked with Docker for application containerization",
    ],
    technologies: [
      "Backend Development",
      "Authentication",
      "Docker",
    ],
    icon: Workflow,
  },
  {
    id: "04",
    type: "EDUCATION",
    role: "B.Tech — Computer Science & Engineering",
    organization: "BIT Mesra, Off-Campus Deoghar",
    period: "2021 — 2025",
    location: "Deoghar, Jharkhand, India",
    description:
      "Completed undergraduate studies in Computer Science and Engineering, building foundations in software development and computer science.",
    achievements: [
      "Studied core computer science and engineering concepts",
      "Developed software projects and programming skills",
      "Graduated with a CGPA of 7.72 / 10",
    ],
    technologies: [
      "Computer Science",
      "Software Engineering",
      "Programming",
    ],
    icon: GraduationCap,
  },
];

export default function ExperienceSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="experience"
      className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-10 lg:py-32"
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute left-0 top-1/4 h-80 w-80 rounded-full bg-cyan-500/10 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-purple-500/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Header */}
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
            A record of my professional journey, internships, and academic
            foundation in software engineering and intelligent automation.
          </p>
        </motion.div>

        {/* Timeline summary */}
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
                Professional and academic milestones
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <span className="rounded-full border border-cyan-400/15 bg-cyan-400/5 px-3 py-2 font-mono text-[10px] text-cyan-300">
              01 PROFESSIONAL ROLE
            </span>

            <span className="rounded-full border border-purple-400/15 bg-purple-400/5 px-3 py-2 font-mono text-[10px] text-purple-300">
              02 INTERNSHIPS
            </span>

            <span className="rounded-full border border-blue-400/15 bg-blue-400/5 px-3 py-2 font-mono text-[10px] text-blue-300">
              01 DEGREE
            </span>
          </div>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          <div className="absolute bottom-5 left-[19px] top-5 w-px bg-gradient-to-b from-cyan-400/60 via-blue-400/30 to-purple-400/10 sm:left-1/2 sm:-translate-x-1/2" />

          <div className="space-y-8 sm:space-y-12">
            {experiences.map((item, index) => {
              const Icon = item.icon;
              const isLeft = index % 2 === 0;

              return (
                <motion.div
                  key={item.id}
                  initial={
                    reduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 35 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.6,
                    delay: reduceMotion ? 0 : index * 0.08,
                  }}
                  className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-4 sm:grid-cols-[1fr_50px_1fr] sm:gap-5"
                >
                  {/* Timeline node */}
                  <div className="relative z-10 flex justify-center sm:col-start-2 sm:row-start-1">
                    <motion.div
                      animate={
                        reduceMotion
                          ? {}
                          : {
                              boxShadow: [
                                "0 0 0 rgba(34,211,238,0.1)",
                                "0 0 18px rgba(34,211,238,0.35)",
                                "0 0 0 rgba(34,211,238,0.1)",
                              ],
                            }
                      }
                      transition={{ duration: 3, repeat: Infinity }}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/40 bg-[#050914] sm:h-12 sm:w-12"
                    >
                      <span className="font-mono text-[10px] text-cyan-300">
                        {item.id}
                      </span>
                    </motion.div>
                  </div>

                  {/* Experience card */}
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
                        {item.type}
                      </span>

                      {item.status && (
                        <span className="flex items-center gap-2 font-mono text-[9px] tracking-widest text-green-300">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400" />
                          {item.status}
                        </span>
                      )}
                    </div>

                    <div className="mb-5 flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/5">
                        <Icon className="h-5 w-5 text-cyan-300" />
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-base font-bold leading-6 text-white sm:text-lg">
                          {item.role}
                        </h3>

                        <p className="mt-1 text-xs text-cyan-200/80">
                          {item.organization}
                        </p>
                      </div>
                    </div>

                    <div className="mb-5 flex flex-wrap gap-2">
                      <span className="rounded-lg border border-slate-700/40 bg-slate-950/40 px-3 py-2 font-mono text-[9px] tracking-wider text-slate-400">
                        {item.period}
                      </span>

                      <span className="rounded-lg border border-slate-700/40 bg-slate-950/40 px-3 py-2 font-mono text-[9px] tracking-wider text-slate-400">
                        {item.location}
                      </span>
                    </div>

                    <p className="text-xs leading-6 text-slate-400 sm:text-sm sm:leading-7">
                      {item.description}
                    </p>

                    <div className="mt-6">
                      <p className="mb-3 font-mono text-[9px] tracking-[0.2em] text-slate-500">
                        KEY CONTRIBUTIONS
                      </p>

                      <ul className="space-y-3">
                        {item.achievements.map((achievement) => (
                          <li
                            key={achievement}
                            className="flex items-start gap-3 text-xs leading-5 text-slate-400"
                          >
                            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400/70" />

                            <span>{achievement}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-700/30 pt-5">
                      {item.technologies.map((technology) => (
                        <span
                          key={technology}
                          className="rounded-lg border border-slate-700/40 bg-slate-950/30 px-2.5 py-1.5 font-mono text-[9px] text-slate-500 transition-colors group-hover:border-cyan-400/20 group-hover:text-cyan-200"
                        >
                          {technology}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                      <span className="font-mono text-[9px] tracking-widest text-slate-600">
                        RECORD_{item.id}
                      </span>

                      <ArrowUpRight className="h-4 w-4 text-slate-600 transition-colors group-hover:text-cyan-300" />
                    </div>
                  </motion.article>

                  {/* Opposite column */}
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

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 flex items-center gap-3 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.03] p-5 sm:p-6"
        >
          <GraduationCap className="h-5 w-5 shrink-0 text-cyan-300" />

          <p className="text-xs leading-6 text-slate-500">
            <span className="text-cyan-300">CAREER LOG:</span> This timeline
            documents my progression through academic learning, internships,
            and professional software automation work.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
