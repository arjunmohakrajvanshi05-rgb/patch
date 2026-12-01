/**
 * POST /auth/signout: clears the session cookies and sends the user home.
 * It's POST (not GET) so a stray link or image can't log someone out.
 */
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
