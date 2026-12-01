/**
 * Top navigation bar shared by the public pages.
 * A server component (the default in the App Router): it renders on the server
 * and ships zero JavaScript to the browser.
 */
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
        <Link href="/" className="font-mono text-sm font-semibold tracking-widest">
          PATCH
        </Link>
        <nav className="flex items-center gap-2">
          <a
            href="https://github.com/arjunmohakrajvanshi05-rgb/patch"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            GitHub
          </a>
          <Link href="/login" className={buttonVariants({ size: "sm" })}>
            Sign in
          </Link>
        </nav>
      </div>
    </header>
  );
}
