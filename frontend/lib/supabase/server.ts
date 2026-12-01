/**
 * Supabase client for code that runs ON THE SERVER (server components, route handlers).
 *
 * The server has no `document.cookie`, so we hand Supabase the request's cookies
 * through Next.js's `cookies()` helper. Create a NEW client per request: never
 * share one between users.
 */
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(env.supabaseUrl, env.supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server components are not allowed to set cookies. That's OK:
          // proxy.ts refreshes the session cookies on every request instead.
        }
      },
    },
  });
}
