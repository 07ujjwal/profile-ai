import { API_BASE_URL, API_TIMEOUT_MS } from "./config";

export interface ApiRequestInit extends RequestInit {
  timeoutMs?: number;
  baseUrl?: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getErrorMessage(body: unknown, status: number): string {
  if (typeof body === "object" && body !== null && "detail" in body) {
    const detail = body.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) => {
          if (
            typeof item === "object" &&
            item !== null &&
            "msg" in item &&
            typeof item.msg === "string"
          ) {
            return item.msg;
          }

          return null;
        })
        .filter((message): message is string => message !== null);

      if (messages.length > 0) {
        return messages.join(" ");
      }
    }
  }

  return `Request failed (${status})`;
}

export async function apiRequest<T>(
  path: string,
  init: ApiRequestInit = {},
): Promise<T> {
  const {
    timeoutMs = API_TIMEOUT_MS,
    baseUrl = API_BASE_URL,
    ...requestInit
  } = init;
  if (!baseUrl) {
    throw new ApiError("The API base URL is not configured.");
  }
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const forwardAbort = () => controller.abort();

  if (requestInit.signal?.aborted) {
    controller.abort();
  } else {
    requestInit.signal?.addEventListener("abort", forwardAbort, { once: true });
  }

  const headers = new Headers(requestInit.headers);
  const isFormData =
    typeof FormData !== "undefined" && requestInit.body instanceof FormData;
  if (requestInit.body && !isFormData) {
    headers.set("Content-Type", "application/json");
  }

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...requestInit,
      headers,
      signal: controller.signal,
    });

    let responseBody: unknown;
    if (response.status !== 204) {
      const text = await response.text();
      if (text) {
        try {
          responseBody = JSON.parse(text);
        } catch {
          responseBody = text;
        }
      }
    }

    if (!response.ok) {
      throw new ApiError(
        getErrorMessage(responseBody, response.status),
        response.status,
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    if (responseBody === undefined) {
      throw new ApiError("The server returned an empty response.", response.status);
    }

    return responseBody as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (controller.signal.aborted) {
      throw new ApiError("The request timed out or was cancelled.");
    }

    throw new ApiError("Unable to connect to the portfolio API.");
  } finally {
    clearTimeout(timeoutId);
    requestInit.signal?.removeEventListener("abort", forwardAbort);
  }
}