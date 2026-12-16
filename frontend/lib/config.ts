const configuredApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

export const API_BASE_URL = (
  configuredApiBaseUrl || "http://localhost:8000"
).replace(/\/+$/, "");

export const API_TIMEOUT_MS = 10_000;