"use client";

import { useCallback, useEffect, useState } from "react";
import ApiState from "@/components/ui/api-state";
import {
  createCertification,
  deleteCertification,
  getCertifications,
  updateCertification,
  type CertificationInput,
} from "@/lib/api/certifications";
import {
  createEducation,
  deleteEducation,
  getEducation,
  updateEducation,
  type EducationInput,
} from "@/lib/api/education";
import {
  createExperience,
  deleteExperience,
  getExperiences,
  updateExperience,
  type ExperienceInput,
} from "@/lib/api/experience";
import {
  assignProjectSkills,
  createProject,
  deleteProject,
  getProjectSkills,
  getProjects,
  updateProject,
  type ProjectInput,
} from "@/lib/api/projects";
import {
  createSkill,
  deleteSkill,
  getSkills,
  updateSkill,
  type SkillInput,
} from "@/lib/api/skills";
import type {
  Certification,
  Education,
  Experience,
  Project,
  Skill,
} from "@/types";

export type ResourceKey =
  | "projects"
  | "skills"
  | "experience"
  | "education"
  | "certifications";

type AdminRecord = Project | Skill | Experience | Education | Certification;
type FieldValue = string | boolean;
type FormValues = Record<string, FieldValue>;
type FieldKind = "text" | "textarea" | "url" | "date" | "number" | "checkbox";

interface FieldDefinition {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  defaultValue?: FieldValue;
}

export const RESOURCE_TABS: { key: ResourceKey; label: string }[] = [
  { key: "projects", label: "Projects" },
  { key: "skills", label: "Skills" },
  { key: "experience", label: "Experience" },
  { key: "education", label: "Education" },
  { key: "certifications", label: "Certifications" },
];

const fields: Record<ResourceKey, FieldDefinition[]> = {
  projects: [
    { key: "title", label: "Title", kind: "text", required: true },
    { key: "slug", label: "Slug", kind: "text", required: true },
    { key: "summary", label: "Summary", kind: "textarea", required: true },
    {
      key: "description",
      label: "Description",
      kind: "textarea",
      required: true,
    },
    { key: "repository_url", label: "Repository URL", kind: "url" },
    { key: "live_url", label: "Live URL", kind: "url" },
    { key: "image_url", label: "Image URL", kind: "text" },
    { key: "featured", label: "Featured", kind: "checkbox" },
    {
      key: "skill_ids",
      label: "Associated skill IDs (comma-separated; blank keeps existing)",
      kind: "text",
    },
    {
      key: "display_order",
      label: "Display order",
      kind: "number",
      defaultValue: "0",
    },
    {
      key: "status",
      label: "Status",
      kind: "text",
      required: true,
      defaultValue: "completed",
    },
  ],
  skills: [
    { key: "name", label: "Name", kind: "text", required: true },
    { key: "category", label: "Category", kind: "text", required: true },
    { key: "proficiency", label: "Proficiency", kind: "text" },
    {
      key: "display_order",
      label: "Display order",
      kind: "number",
      defaultValue: "0",
    },
  ],
  experience: [
    { key: "company", label: "Company", kind: "text", required: true },
    { key: "role", label: "Role", kind: "text", required: true },
    { key: "location", label: "Location", kind: "text" },
    { key: "employment_type", label: "Employment type", kind: "text" },
    {
      key: "start_date",
      label: "Start date",
      kind: "date",
      required: true,
    },
    { key: "end_date", label: "End date", kind: "date" },
    { key: "is_current", label: "Current role", kind: "checkbox" },
    {
      key: "description",
      label: "Description",
      kind: "textarea",
      required: true,
    },
    {
      key: "display_order",
      label: "Display order",
      kind: "number",
      defaultValue: "0",
    },
  ],
  education: [
    { key: "institution", label: "Institution", kind: "text", required: true },
    { key: "degree", label: "Degree", kind: "text", required: true },
    { key: "field_of_study", label: "Field of study", kind: "text" },
    { key: "start_date", label: "Start date", kind: "date" },
    { key: "end_date", label: "End date", kind: "date" },
    { key: "grade", label: "Grade", kind: "text" },
    { key: "description", label: "Description", kind: "textarea" },
  ],
  certifications: [
    { key: "name", label: "Name", kind: "text", required: true },
    { key: "issuer", label: "Issuer", kind: "text", required: true },
    { key: "credential_id", label: "Credential ID", kind: "text" },
    { key: "credential_url", label: "Credential URL", kind: "url" },
    { key: "issue_date", label: "Issue date", kind: "date" },
    { key: "expiry_date", label: "Expiry date", kind: "date" },
  ],
};

const textValue = (values: FormValues, key: string) =>
  String(values[key] ?? "").trim();

const nullableText = (values: FormValues, key: string) =>
  textValue(values, key) || null;

const numberValue = (values: FormValues, key: string) => {
  const parsed = Number(values[key] ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

function parseSkillIds(value: FieldValue | undefined) {
  const raw = String(value ?? "").trim();
  if (!raw) return [];

  const parsed = raw.split(",").map((part) => Number(part.trim()));
  if (parsed.some((id) => !Number.isSafeInteger(id) || id < 1)) {
    throw new Error("Enter valid positive skill IDs separated by commas.");
  }
  return Array.from(new Set(parsed));
}

function loadRecords(resource: ResourceKey): Promise<AdminRecord[]> {
  switch (resource) {
    case "projects":
      return getProjects({ limit: 100 });
    case "skills":
      return getSkills({ limit: 200 });
    case "experience":
      return getExperiences();
    case "education":
      return getEducation();
    case "certifications":
      return getCertifications();
  }
}

async function saveRecord(
  resource: ResourceKey,
  recordId: number | null,
  values: FormValues,
  csrfToken: string,
): Promise<AdminRecord> {
  switch (resource) {
    case "projects": {
      const payload: ProjectInput = {
        title: textValue(values, "title"),
        slug: textValue(values, "slug"),
        summary: textValue(values, "summary"),
        description: textValue(values, "description"),
        repository_url: nullableText(values, "repository_url"),
        live_url: nullableText(values, "live_url"),
        image_url: nullableText(values, "image_url"),
        featured: values.featured === true,
        display_order: numberValue(values, "display_order"),
        status: textValue(values, "status") || "completed",
      };
      return recordId === null
        ? createProject(payload, csrfToken)
        : updateProject(recordId, payload, csrfToken);
    }
    case "skills": {
      const payload: SkillInput = {
        name: textValue(values, "name"),
        category: textValue(values, "category"),
        proficiency: nullableText(values, "proficiency"),
        display_order: numberValue(values, "display_order"),
      };
      return recordId === null
        ? createSkill(payload, csrfToken)
        : updateSkill(recordId, payload, csrfToken);
    }
    case "experience": {
      const payload: ExperienceInput = {
        company: textValue(values, "company"),
        role: textValue(values, "role"),
        location: nullableText(values, "location"),
        employment_type: nullableText(values, "employment_type"),
        start_date: textValue(values, "start_date"),
        end_date: nullableText(values, "end_date"),
        is_current: values.is_current === true,
        description: textValue(values, "description"),
        display_order: numberValue(values, "display_order"),
      };
      return recordId === null
        ? createExperience(payload, csrfToken)
        : updateExperience(recordId, payload, csrfToken);
    }
    case "education": {
      const payload: EducationInput = {
        institution: textValue(values, "institution"),
        degree: textValue(values, "degree"),
        field_of_study: nullableText(values, "field_of_study"),
        start_date: nullableText(values, "start_date"),
        end_date: nullableText(values, "end_date"),
        grade: nullableText(values, "grade"),
        description: nullableText(values, "description"),
      };
      return recordId === null
        ? createEducation(payload, csrfToken)
        : updateEducation(recordId, payload, csrfToken);
    }
    case "certifications": {
      const payload: CertificationInput = {
        name: textValue(values, "name"),
        issuer: textValue(values, "issuer"),
        credential_id: nullableText(values, "credential_id"),
        credential_url: nullableText(values, "credential_url"),
        issue_date: nullableText(values, "issue_date"),
        expiry_date: nullableText(values, "expiry_date"),
      };
      return recordId === null
        ? createCertification(payload, csrfToken)
        : updateCertification(
            recordId,
            payload,
            csrfToken,
          );
    }
  }
}

function deleteRecord(
  resource: ResourceKey,
  recordId: number,
  csrfToken: string,
): Promise<void> {
  switch (resource) {
    case "projects":
      return deleteProject(recordId, csrfToken);
    case "skills":
      return deleteSkill(recordId, csrfToken);
    case "experience":
      return deleteExperience(recordId, csrfToken);
    case "education":
      return deleteEducation(recordId, csrfToken);
    case "certifications":
      return deleteCertification(recordId, csrfToken);
  }
}

function initialValues(resource: ResourceKey): FormValues {
  return Object.fromEntries(
    fields[resource].map((field) => [
      field.key,
      field.defaultValue ??
        (field.kind === "checkbox" ? false : ""),
    ]),
  );
}

function valuesFromRecord(
  resource: ResourceKey,
  record: AdminRecord,
): FormValues {
  const result: FormValues = {};
  for (const field of fields[resource]) {
    const value = record[field.key as keyof AdminRecord];
    result[field.key] =
      typeof value === "boolean"
        ? value
        : value === null || value === undefined
          ? ""
          : String(value);
  }
  return result;
}

function recordTitle(record: AdminRecord) {
  if ("title" in record) return record.title;
  if ("name" in record) return record.name;
  if ("role" in record) return record.role;
  return record.degree;
}

function recordSubtitle(record: AdminRecord) {
  if ("company" in record) return record.company;
  if ("institution" in record) return record.institution;
  if ("issuer" in record) return record.issuer;
  if ("category" in record) return record.category;
  return record.slug;
}

interface ResourceManagerProps {
  resource: ResourceKey;
  csrfToken: string;
}

export default function ResourceManager({
  resource,
  csrfToken,
}: ResourceManagerProps) {
  const [records, setRecords] = useState<AdminRecord[]>([]);
  const [listStatus, setListStatus] = useState<"loading" | "success" | "error">(
    "loading",
  );
  const [listError, setListError] = useState("");
  const [recordId, setRecordId] = useState<number | null>(null);
  const [values, setValues] = useState<FormValues>(() => initialValues(resource));
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");

  const refresh = useCallback(async () => {
    setListStatus("loading");
    setListError("");
    try {
      setRecords(await loadRecords(resource));
      setListStatus("success");
    } catch (error) {
      setListStatus("error");
      setListError(
        error instanceof Error ? error.message : "Unable to load records.",
      );
    }
  }, [resource]);

  useEffect(() => {
    setRecordId(null);
    setValues(initialValues(resource));
    setFormError("");
    void refresh();
  }, [refresh, resource]);

  const startEdit = async (record: AdminRecord) => {
    setRecordId(record.id);
    setValues(valuesFromRecord(resource, record));
    setFormError("");
    if (resource === "projects") {
      try {
        const skills = await getProjectSkills(record.id);
        setValues((current) => ({
          ...current,
          skill_ids: skills.map((skill) => skill.id).join(", "),
        }));
      } catch (error) {
        setFormError(
          error instanceof Error
            ? `Could not load project skill links: ${error.message}`
            : "Could not load project skill links.",
        );
      }
    }
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setFormError("");
    try {
      const skillIds =
        resource === "projects" ? parseSkillIds(values.skill_ids) : [];
      const saved = await saveRecord(resource, recordId, values, csrfToken);
      if (resource === "projects" && skillIds.length > 0) {
        try {
          await assignProjectSkills(saved.id, skillIds, csrfToken);
        } catch (error) {
          await refresh();
          throw new Error(
            `Project saved, but skill links were not updated: ${
              error instanceof Error ? error.message : "request failed"
            }`,
          );
        }
      }
      setRecordId(null);
      setValues(initialValues(resource));
      await refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to save this record.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this record? This cannot be undone.")) return;
    setDeletingId(id);
    setFormError("");
    try {
      await deleteRecord(resource, id, csrfToken);
      if (recordId === id) {
        setRecordId(null);
        setValues(initialValues(resource));
      }
      await refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to delete this record.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const updateValue = (key: string, value: FieldValue) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
      <section className="neon-glass rounded-2xl p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold capitalize text-white">
              {resource} records
            </h2>
            {listStatus === "success" && (
              <p className="mt-1 text-xs text-slate-500">
                {records.length} records
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setRecordId(null);
              setValues(initialValues(resource));
              setFormError("");
            }}
            className="rounded-xl border border-cyan-400/25 bg-cyan-400/5 px-4 py-2.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-400/10"
          >
            New record
          </button>
        </div>

        {listStatus === "loading" && <ApiState status="loading" />}
        {listStatus === "error" && (
          <ApiState status="error" message={listError} onRetry={refresh} />
        )}
        {listStatus === "success" &&
          (records.length === 0 ? (
            <p className="rounded-xl border border-white/5 p-5 text-sm text-slate-400">
              No records yet. Add the first one using the form.
            </p>
          ) : (
            <div className="space-y-3">
              {records.map((record) => (
                <article
                  key={record.id}
                  className="flex flex-col gap-3 rounded-xl border border-white/10 bg-slate-950/30 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-white">
                      {recordTitle(record)}
                    </h3>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {recordSubtitle(record)} · ID {record.id}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(record)}
                      className="rounded-lg border border-cyan-400/20 px-3 py-2 text-xs text-cyan-300 hover:bg-cyan-400/10"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === record.id}
                      onClick={() => void handleDelete(record.id)}
                      className="rounded-lg border border-red-400/20 px-3 py-2 text-xs text-red-300 hover:bg-red-400/10 disabled:opacity-50"
                    >
                      {deletingId === record.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ))}
      </section>

      <section className="neon-glass h-fit rounded-2xl p-5 sm:p-6">
        <div className="mb-5">
          <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">
            {recordId === null ? "CREATE RECORD" : `EDIT RECORD ${recordId}`}
          </p>
          <h2 className="mt-2 text-lg font-bold text-white">
            {resource[0].toUpperCase() + resource.slice(1)}
          </h2>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          {fields[resource].map((field) => (
            <label
              key={field.key}
              className={
                field.kind === "checkbox"
                  ? "flex items-center gap-3 rounded-lg border border-white/10 p-3 text-sm text-slate-300"
                  : "block space-y-2 text-xs text-slate-400"
              }
            >
              {field.kind === "checkbox" ? (
                <>
                  <input
                    type="checkbox"
                    checked={values[field.key] === true}
                    onChange={(event) =>
                      updateValue(field.key, event.target.checked)
                    }
                    className="h-4 w-4 accent-cyan-400"
                  />
                  {field.label}
                </>
              ) : (
                <>
                  {field.label}
                  {field.kind === "textarea" ? (
                    <textarea
                      required={field.required}
                      value={String(values[field.key] ?? "")}
                      onChange={(event) =>
                        updateValue(field.key, event.target.value)
                      }
                      rows={field.key === "description" ? 4 : 2}
                      className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400/40"
                    />
                  ) : (
                    <input
                      type={field.kind}
                      required={field.required}
                      min={field.kind === "number" ? 0 : undefined}
                      value={String(values[field.key] ?? "")}
                      onChange={(event) =>
                        updateValue(field.key, event.target.value)
                      }
                      className="w-full rounded-lg border border-white/10 bg-slate-950/60 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400/40"
                    />
                  )}
                </>
              )}
            </label>
          ))}

          {formError && (
            <p role="alert" className="rounded-lg bg-red-400/5 p-3 text-xs text-red-300">
              {formError}
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : recordId === null ? "Create" : "Save changes"}
            </button>
            {recordId !== null && (
              <button
                type="button"
                onClick={() => {
                  setRecordId(null);
                  setValues(initialValues(resource));
                  setFormError("");
                }}
                className="rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
