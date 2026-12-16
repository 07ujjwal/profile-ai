import { apiRequest } from "../api-client";
import { adminRequest } from "./admin";
import type { Experience } from "../../types";

export type ExperienceInput = Omit<Experience, "id">;
export type ExperienceUpdate = Partial<ExperienceInput>;

export function getExperiences(): Promise<Experience[]> {
  return apiRequest<Experience[]>("/experience/");
}

export function createExperience(
  payload: ExperienceInput,
  csrfToken: string,
): Promise<Experience> {
  return adminRequest<Experience>("/experience/", csrfToken, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateExperience(
  experienceId: number,
  payload: ExperienceUpdate,
  csrfToken: string,
): Promise<Experience> {
  return adminRequest<Experience>(`/experience/${experienceId}`, csrfToken, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteExperience(
  experienceId: number,
  csrfToken: string,
): Promise<void> {
  return adminRequest<void>(`/experience/${experienceId}`, csrfToken, {
    method: "DELETE",
  });
}
