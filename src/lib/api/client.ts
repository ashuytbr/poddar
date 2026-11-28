export class ApiError extends Error {
  constructor(
    message: string,
    public status = 0,
  ) {
    super(message);
  }
}
export const apiBase = (import.meta.env["VITE_API_BASE_URL"] ?? "").replace(/\/$/, "");
export const configured = Boolean(apiBase);
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!configured)
    throw new ApiError(
      "Your external API is not connected. Add VITE_API_BASE_URL to connect your workspace.",
    );
  if (!apiBase.startsWith("https://") && !apiBase.startsWith("http://localhost"))
    throw new ApiError("The API address must use HTTPS.");
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData))
    headers.set("Content-Type", "application/json");
  if (init.method && !["GET", "HEAD"].includes(init.method)) {
    const csrf = document.cookie
      .split("; ")
      .find((c) => c.startsWith("pix_csrf="))
      ?.slice(9);
    if (csrf) headers.set("X-CSRF-Token", decodeURIComponent(csrf));
  }
  let response: Response;
  try {
    response = await fetch(`${apiBase}/api/v1${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      "Your photography service is unavailable. Please check the API connection and try again.",
    );
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { detail?: string };
    throw new ApiError(
      typeof body.detail === "string"
        ? body.detail
        : `Request failed (${response.status}). Please try again.`,
      response.status,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
export type Role = "super_admin" | "photographer" | "event_manager" | "guest";
export interface User {
  id: string;
  email: string;
  display_name: string;
  role: Role;
  suspended: boolean;
}
export interface EventRecord {
  id: string;
  name: string;
  event_type: string;
  date: string;
  location: string;
  cover_url: string | null;
  photo_count: number;
  processed_count: number;
  guest_views: number;
  status: string;
  access_url?: string;
}
export interface Overview {
  total_events: number;
  total_photos: number;
  total_faces: number;
  total_guest_sessions: number;
  total_downloads: number;
  storage_bytes: number;
}
export const api = {
  me: () => request<User>("/auth/me"),
  login: (email: string, password: string) =>
    request<User>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  logout: () => request<void>("/auth/logout", { method: "POST" }),
  events: () => request<{ items: EventRecord[]; total: number }>("/events"),
  overview: () => request<Overview>("/dashboard/overview"),
};
