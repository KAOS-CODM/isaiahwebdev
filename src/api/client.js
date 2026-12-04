/**
 * HTTP client for the existing portfolio backend.
 *
 * - One configurable base URL (src/config.js).
 * - Reads JSON and understands the backend's error envelope:
 *   { error: { code, message, status } }
 * - Public content endpoints only; no credentials, no admin tokens.
 * - Never retries into a fabricated response — callers decide how to show failure.
 */

import { API_BASE_URL } from "@/config";

const DEFAULT_TIMEOUT = 30000;

export class ApiError extends Error {
  constructor(message, { status = 0, code = "REQUEST_FAILED", payload = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.payload = payload;
  }
}

export async function apiRequest(path, { method = "GET", body, headers, timeout = DEFAULT_TIMEOUT } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    const aborted = error?.name === "AbortError";
    throw new ApiError(
      aborted
        ? "The content service took too long to respond."
        : "The content service could not be reached from this browser.",
      { status: 0, code: aborted ? "TIMEOUT" : "NETWORK_ERROR" }
    );
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message || `The content service returned ${response.status}.`,
      {
        status: payload?.error?.status ?? response.status,
        code: payload?.error?.code ?? "HTTP_ERROR",
        payload,
      }
    );
  }

  if (!payload || typeof payload !== "object") {
    throw new ApiError("The content service returned an unreadable response.", {
      status: response.status,
      code: "INVALID_RESPONSE",
    });
  }

  return payload;
}

export { API_BASE_URL };