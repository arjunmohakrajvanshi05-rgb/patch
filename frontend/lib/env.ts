/**
 * Central place for reading environment variables in the frontend.
 *
 * WHY: Next.js only exposes variables starting with NEXT_PUBLIC_ to the browser.
 * Reading them in one file means a typo shows up in one place, and the rest of
 * the app can ask "is Supabase configured?" instead of crashing when keys are missing.
 *
 * Values come from `frontend/.env.local` on your machine, and from the Vercel
 * dashboard in production. See `.env.example` for the list.
 */

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  // Supabase calls this the "publishable" key (older projects call it "anon").
  // It is SAFE to expose to the browser: it only allows what your auth rules allow.
  supabaseKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  // Where the FastAPI backend lives. Locally that's http://localhost:8000.
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
};

export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseKey);
