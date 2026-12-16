import { apiRequest } from "../api-client";
import type { ContactRequest, ContactResponse } from "../../types";

export function sendContactMessage(
  payload: ContactRequest,
): Promise<ContactResponse> {
  return apiRequest<ContactResponse>("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 30_000,
  });
}
