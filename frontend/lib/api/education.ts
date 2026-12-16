import { apiRequest } from "../api-client";
import { adminRequest } from "./admin";
import type { Education } from "../../types";

export type EducationInput = Omit<Education, "id">;
export type EducationUpdate = Partial<EducationInput>;

export function getEducation(): Promise<Education[]> {
  return apiRequest<Education[]>("/education/");
}

export function createEducation(
  payload: EducationInput,
  csrfToken: string,
): Promise<Education> {
  return adminRequest<Education>("/education/", csrfToken, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateEducation(
  educationId: number,
  payload: EducationUpdate,
  csrfToken: string,
): Promise<Education> {
  return adminRequest<Education>(`/education/${educationId}`, csrfToken, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteEducation(
  educationId: number,
  csrfToken: string,
): Promise<void> {
  return adminRequest<void>(`/education/${educationId}`, csrfToken, {
    method: "DELETE",
  });
}
