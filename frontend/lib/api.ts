/**
 * Tiny helper for calling the FastAPI backend.
 *
 * Every request carries the user's Supabase access token in the
 * `Authorization: Bearer <token>` header. The backend verifies that token
 * (see backend/app/core/auth.py) to know who is calling.
 * Fun fact: getting this header wrong is exactly the kind of bug PATCH will diagnose.
 */
import { env } from "@/lib/env";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function apiFetch<T>(
  path: string,
  accessToken: string | null,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const res = await fetch(`${env.apiUrl}${path}`, { ...init, headers, cache: "no-store" });
  if (!res.ok) {
    throw new ApiError(res.status, `${res.status} ${res.statusText} from ${path}`);
  }
  return res.json() as Promise<T>;
}
