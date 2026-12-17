const configuredApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
const defaultApiBaseUrl =
  process.env.NODE_ENV === "production"
    ? "https://profile-ai-1-d4wa.onrender.com"
    : "http://localhost:8000";

export const API_BASE_URL = (
  configuredApiBaseUrl || defaultApiBaseUrl
).replace(/\/+$/, "");

export const API_TIMEOUT_MS = 10_000;