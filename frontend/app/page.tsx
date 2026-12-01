/**
 * The landing page ("/"). Its job: explain PATCH in 10 seconds and get people to sign up.
 * Step 1's "live URL" deliverable is this page deployed on Vercel.
 */
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";

const features = [
  {
    title: "Diagnose errors",
    body: "Paste a failing request or log. PATCH reads it against your OpenAPI spec and tells you the root cause, with a confidence level.",
  },
  {
    title: "Find the affected code",
    body: "Connect a GitHub repo. PATCH indexes every API call so it can point at the exact file, function and line.",
  },
  {
    title: "Catch API changes early",
    body: "PATCH watches the specs you depend on. When a field is renamed or removed, you see every place in your code that breaks before production does.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-6 py-20">
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            AI integration engineer
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            When an API integration breaks, PATCH finds out why and writes the fix.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            Stop jumping between logs, API docs, Postman and GitHub. PATCH puts the error, the
            spec and your code in one place and works out the root cause for you.
          </p>
          <div className="mt-8 flex gap-3">
            <Link href="/login" className={buttonVariants({ size: "lg" })}>
              Get started
            </Link>
            <a href="#how" className={buttonVariants({ size: "lg", variant: "outline" })}>
              How it works
            </a>
          </div>

          {/* A static example of the output PATCH will produce. */}
          <div className="mt-14 overflow-hidden rounded-xl border bg-card font-mono text-sm">
            <div className="border-b px-4 py-2 text-xs text-muted-foreground">
              POST /api/payment → 401 Unauthorized
            </div>
            <div className="space-y-1 p-4">
              <p className="font-sans font-medium">Root cause found (high confidence)</p>
              <p className="font-sans text-muted-foreground">
                The API expects a Bearer token. Found in src/services/payment.ts:42
              </p>
              <pre className="mt-3 overflow-x-auto rounded-md bg-muted p-3 leading-6">
                <span className="text-red-600 dark:text-red-400">
                  {"- Authorization: `Token ${apiKey}`"}
                </span>
                {"\n"}
                <span className="text-green-700 dark:text-green-400">
                  {"+ Authorization: `Bearer ${apiKey}`"}
                </span>
              </pre>
            </div>
          </div>
        </section>

        <section id="how" className="border-t">
          <div className="mx-auto grid max-w-5xl gap-6 px-6 py-16 sm:grid-cols-3">
            {features.map((f) => (
              <div key={f.title}>
                <h2 className="font-medium">{f.title}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        PATCH. Built in public.
      </footer>
    </>
  );
}
