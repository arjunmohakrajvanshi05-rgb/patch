/**
 * /dashboard: the first private page. proxy.ts already redirected anyone not logged in.
 *
 * This page proves the WHOLE Step 1 chain works end to end:
 *   browser -> Next.js server -> (Bearer token) -> FastAPI -> verifies JWT -> Postgres
 *
 * WHY THE <Suspense>: Next.js 16 pre-renders as much of every page as it can ahead of
 * time ("Cache Components"). Anything that depends on the specific visitor (their
 * cookies, a fetch for their data) can't be pre-rendered, so it must sit inside
 * <Suspense>. The page shell is sent instantly; the user-specific part streams in
 * when ready, showing the `fallback` meanwhile.
 */
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { apiFetch, ApiError } from "@/lib/api";
import { isSupabaseConfigured } from "@/lib/env";
import type { Me } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

async function ConnectionCheck() {
  // Only run for a REAL request, never during a prerender/prefetch. Two reasons:
  //  1. Supabase compares Date.now() with the token's expiry; a time captured
  //     ahead of time could be stale, so Next.js forbids it during prerendering.
  //  2. This component writes to the database (creates the user row). Side
  //     effects must not happen just because a link was prefetched.
  await connection();
  if (!isSupabaseConfigured) redirect("/login"); // proxy.ts does this too; belt and braces
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // The access token is the JWT we forward to the backend.
  const {
    data: { session },
  } = await supabase.auth.getSession();

  let me: Me | null = null;
  let backendError: string | null = null;
  try {
    me = await apiFetch<Me>("/api/me", session?.access_token ?? null);
  } catch (e) {
    backendError =
      e instanceof ApiError
        ? e.message
        : "Could not reach the backend. Is it running on the URL in NEXT_PUBLIC_API_URL?";
  }

  return (
    <>
      <p>Signed in as: {user.email}</p>
      {me && (
        <pre className="mt-4 overflow-x-auto rounded-md bg-muted p-3">
          {JSON.stringify(me, null, 2)}
        </pre>
      )}
      {backendError && <p className="mt-4 text-destructive">Backend: {backendError}</p>}
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <form action="/auth/signout" method="post">
          <Button variant="outline" size="sm" type="submit">
            Sign out
          </Button>
        </form>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Connection check</CardTitle>
          <CardDescription>
            If you can see your user record below, frontend, auth, backend and database are all
            wired together.
          </CardDescription>
        </CardHeader>
        <CardContent className="font-mono text-sm">
          <Suspense fallback={<p className="text-muted-foreground">Checking connection...</p>}>
            <ConnectionCheck />
          </Suspense>
        </CardContent>
      </Card>

      <p className="mt-8 text-sm text-muted-foreground">
        Projects, spec uploads and debugging arrive in Step 2 and Step 3.
      </p>
    </main>
  );
}
