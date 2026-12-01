/**
 * Supabase client for code that runs IN THE BROWSER ("use client" components).
 *
 * Used by the login form to sign users up and in. Supabase stores the session
 * (access token + refresh token) in cookies so the server can read it too.
 */
import { createBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/env";

export function createClient() {
  return createBrowserClient(env.supabaseUrl, env.supabaseKey);
}
