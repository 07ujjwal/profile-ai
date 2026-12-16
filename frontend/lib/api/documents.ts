import { adminRequest } from "./admin";
import type { DocumentRecord } from "../../types";

export function getDocuments(csrfToken: string): Promise<DocumentRecord[]> {
  return adminRequest<DocumentRecord[]>("/documents/", csrfToken);
}

export function uploadDocument(
  title: string,
  file: File,
  csrfToken: string,
): Promise<DocumentRecord> {
  const formData = new FormData();
  formData.set("title", title);
  formData.set("file", file);

  return adminRequest<DocumentRecord>("/documents/upload", csrfToken, {
    method: "POST",
    body: formData,
    timeoutMs: 60_000,
  });
}

export function deleteDocument(
  documentId: number,
  csrfToken: string,
): Promise<void> {
  return adminRequest<void>(`/documents/${documentId}`, csrfToken, {
    method: "DELETE",
  });
}
