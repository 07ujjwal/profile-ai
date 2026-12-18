const configuredApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
const defaultApiBaseUrl =
  process.env.NODE_ENV === "production"
    ? ""
    : "http://localhost:8000";
const configuredRagApiBaseUrl = process.env.NEXT_PUBLIC_RAG_API_BASE_URL;

export const API_BASE_URL = (
  configuredApiBaseUrl || defaultApiBaseUrl
).replace(/\/+$/, "");
export const RAG_API_BASE_URL = (
  configuredRagApiBaseUrl ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:8001")
).replace(/\/+$/, "");

export const API_TIMEOUT_MS = 10_000;