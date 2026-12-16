import { apiRequest } from "../api-client";
import { adminRequest } from "./admin";
import type { Certification } from "../../types";

export type CertificationInput = Omit<Certification, "id">;
export type CertificationUpdate = Partial<CertificationInput>;

export function getCertifications(): Promise<Certification[]> {
  return apiRequest<Certification[]>("/certifications/");
}

export function createCertification(
  payload: CertificationInput,
  csrfToken: string,
): Promise<Certification> {
  return adminRequest<Certification>("/certifications/", csrfToken, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCertification(
  certificationId: number,
  payload: CertificationUpdate,
  csrfToken: string,
): Promise<Certification> {
  return adminRequest<Certification>(
    `/certifications/${certificationId}`,
    csrfToken,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
}

export function deleteCertification(
  certificationId: number,
  csrfToken: string,
): Promise<void> {
  return adminRequest<void>(
    `/certifications/${certificationId}`,
    csrfToken,
    {
      method: "DELETE",
    },
  );
}
