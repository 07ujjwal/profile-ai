import { apiRequest } from "../api-client";
import { adminRequest } from "./admin";
import type { Skill } from "../../types";

export type SkillInput = Omit<Skill, "id">;
export type SkillUpdate = Partial<SkillInput>;

export interface SkillQuery {
  skip?: number;
  limit?: number;
  category?: string;
}

export function getSkills(query: SkillQuery = {}): Promise<Skill[]> {
  const params = new URLSearchParams();
  if (query.skip !== undefined) params.set("skip", String(query.skip));
  if (query.limit !== undefined) params.set("limit", String(query.limit));
  if (query.category) params.set("category", query.category);

  const search = params.size > 0 ? `?${params.toString()}` : "";
  return apiRequest<Skill[]>(`/skills/${search}`);
}

export function createSkill(
  payload: SkillInput,
  csrfToken: string,
): Promise<Skill> {
  return adminRequest<Skill>("/skills/", csrfToken, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSkill(
  skillId: number,
  payload: SkillUpdate,
  csrfToken: string,
): Promise<Skill> {
  return adminRequest<Skill>(`/skills/${skillId}`, csrfToken, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteSkill(
  skillId: number,
  csrfToken: string,
): Promise<void> {
  return adminRequest<void>(`/skills/${skillId}`, csrfToken, {
    method: "DELETE",
  });
}
