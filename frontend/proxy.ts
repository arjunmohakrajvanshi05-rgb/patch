/**
 * Next.js "proxy" (this was called "middleware" before Next.js 16).
 * It runs on the server BEFORE every matching page renders.
 * We use it for one thing: refreshing the Supabase session and guarding private pages.
 */
import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/session";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Run on everything EXCEPT static files and images; otherwise auth checks
  // would run (and slow down) every CSS/JS/image request.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
