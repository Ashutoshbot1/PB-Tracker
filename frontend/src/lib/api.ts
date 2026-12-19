import "server-only";
import { getSessionToken } from "./session";

const API_URL = process.env.API_URL?.replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiErrorBody {
  message?: string;
  errors?: { field?: string | number; message?: string }[];
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  /** Session token to send. Defaults to the one in the current request's cookie. */
  token?: string | null;
}

export interface ApiResponse<T> {
  data: T;
  headers: Headers;
}

/** Calls the PB-Tracker API from the server. Never import this in client code. */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
  if (!API_URL) {
    throw new Error("API_URL is not set. Add it to frontend/.env.local.");
  }

  const token = options.token === undefined ? await getSessionToken() : options.token;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Cookie = `sessionToken=${encodeURIComponent(token)}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      cache: "no-store",
      // Render can take ~30-50s to wake a sleeping service.
      signal: AbortSignal.timeout(45_000),
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection and try again.", 503);
  }

  if (response.status === 204) {
    return { data: undefined as T, headers: response.headers };
  }

  const json: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const body = (json ?? {}) as ApiErrorBody;
    const fieldErrors: Record<string, string> = {};
    for (const issue of body.errors ?? []) {
      if (issue.field !== undefined && issue.message) fieldErrors[String(issue.field)] = issue.message;
    }
    throw new ApiError(
      body.message ?? `Request failed (${response.status})`,
      response.status,
      Object.keys(fieldErrors).length ? fieldErrors : undefined,
    );
  }

  const data = json && typeof json === "object" && "data" in json ? (json as { data: T }).data : (json as T);
  return { data, headers: response.headers };
}

export async function api<T>(path: string, options?: RequestOptions): Promise<T> {
  return (await apiRequest<T>(path, options)).data;
}
