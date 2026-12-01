/**
 * GET /auth/callback: where Supabase's confirmation email sends the user.
 *
 * The link contains a one-time `code`. We trade it for a real session
 * (exchangeCodeForSession), which sets the login cookies, then redirect onward.
 * This is a "route handler": a file named route.ts that returns a Response, not a page.
 */
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next") ?? "/dashboard";
  // Only allow relative redirects, so nobody can craft a link that bounces
  // a freshly logged-in user to an evil site (an "open redirect" bug).
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=confirmation_failed`);
}
