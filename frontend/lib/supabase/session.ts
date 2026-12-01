/**
 * Keeps the user's login session fresh. Called from `proxy.ts` on every request.
 *
 * HOW SUPABASE SESSIONS WORK:
 *  - On login, Supabase gives you an ACCESS token (a JWT, expires in ~1 hour)
 *    and a REFRESH token (long-lived, used to get a new access token).
 *  - Both live in cookies. Before each page renders, this function asks Supabase
 *    "is this access token still valid?". If it's expired, Supabase uses the refresh
 *    token to mint a new one, and we write the new cookies onto the response.
 *  - It also protects private pages: no user + private page means redirect to /login.
 */
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env, isSupabaseConfigured } from "@/lib/env";

const PROTECTED_PREFIXES = ["/dashboard"];

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some((p) => path.startsWith(p));

  // Without keys we can't check anyone's login. Public pages still work;
  // private ones go to /login, which explains how to configure Supabase.
  if (!isSupabaseConfigured) {
    return isProtected ? NextResponse.redirect(new URL("/login", request.url)) : response;
  }

  const supabase = createServerClient(env.supabaseUrl, env.supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        // Write refreshed cookies to the request (so this render sees them)
        // AND to the response (so the browser stores them).
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // IMPORTANT: getUser() contacts Supabase to validate the token. Don't put
  // other code between createServerClient and this call.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  return response;
}
