import { apiRequest } from "../api-client";
import { adminRequest } from "./admin";
import type { Project, Skill } from "../../types";

export type ProjectInput = Omit<
  Project,
  "id" | "created_at" | "updated_at"
>;
export type ProjectUpdate = Partial<ProjectInput>;

export interface ProjectQuery {
  skip?: number;
  limit?: number;
  featured?: boolean;
}

export function getProjects(query: ProjectQuery = {}): Promise<Project[]> {
  const params = new URLSearchParams();
  if (query.skip !== undefined) params.set("skip", String(query.skip));
  if (query.limit !== undefined) params.set("limit", String(query.limit));
  if (query.featured !== undefined) {
    params.set("featured", String(query.featured));
  }

  const search = params.size > 0 ? `?${params.toString()}` : "";
  return apiRequest<Project[]>(`/projects/${search}`);
}

export function getProjectSkills(projectId: number) {
  return apiRequest<Skill[]>(`/projects/${projectId}/skills`);
}

export function assignProjectSkills(
  projectId: number,
  skillIds: number[],
  csrfToken: string,
): Promise<Skill[]> {
  return adminRequest<Skill[]>(`/projects/${projectId}/skills`, csrfToken, {
    method: "PUT",
    body: JSON.stringify({ skill_ids: skillIds }),
  });
}

export function createProject(
  payload: ProjectInput,
  csrfToken: string,
): Promise<Project> {
  return adminRequest<Project>("/projects/", csrfToken, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateProject(
  projectId: number,
  payload: ProjectUpdate,
  csrfToken: string,
): Promise<Project> {
  return adminRequest<Project>(`/projects/${projectId}`, csrfToken, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteProject(
  projectId: number,
  csrfToken: string,
): Promise<void> {
  return adminRequest<void>(`/projects/${projectId}`, csrfToken, {
    method: "DELETE",
  });
}
