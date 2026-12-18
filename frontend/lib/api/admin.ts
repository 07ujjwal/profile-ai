import { apiRequest, type ApiRequestInit } from "../api-client";

export interface AdminSession {
  authenticated: boolean;
  csrf_token: string | null;
}

export interface KnowledgeBaseIngestionResult {
  status: string;
  documents_loaded: number;
  chunks_generated: number;
  vectors_stored: number;
  message: string;
  warnings?: string[];
}

interface AdminCredentials {
  username: string;
  password: string;
}

export function getAdminSession(): Promise<AdminSession> {
  return apiRequest<AdminSession>("/api/admin/session", {
    credentials: "include",
  });
}

export function loginAdmin(
  credentials: AdminCredentials,
): Promise<AdminSession> {
  return apiRequest<AdminSession>("/api/admin/login", {
    method: "POST",
    credentials: "include",
    body: JSON.stringify(credentials),
  });
}

export function adminRequest<T>(
  path: string,
  csrfToken: string,
  init: ApiRequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("X-CSRF-Token", csrfToken);

  return apiRequest<T>(path, {
    ...init,
    credentials: "include",
    headers,
  });
}

export function logoutAdmin(csrfToken: string): Promise<void> {
  return adminRequest<void>("/api/admin/logout", csrfToken, {
    method: "POST",
  });
}

export function rebuildKnowledgeBase(
  csrfToken: string,
): Promise<KnowledgeBaseIngestionResult> {
  return adminRequest<KnowledgeBaseIngestionResult>(
    "/api/knowledge-base/ingest",
    csrfToken,
    { method: "POST", timeoutMs: 600_000 },
  );
}
