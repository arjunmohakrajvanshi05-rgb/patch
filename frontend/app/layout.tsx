/**
 * Root layout: wraps EVERY page. Fonts, global CSS and the <html>/<body> tags live here.
 * In the App Router, a folder = a URL segment, and `page.tsx` inside it = what renders there.
 *   app/page.tsx            ->  /
 *   app/login/page.tsx      ->  /login
 *   app/dashboard/page.tsx  ->  /dashboard
 */
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// The variable names must match globals.css (`--font-sans`, `--font-geist-mono`).
const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PATCH: find and fix broken API integrations",
  description:
    "PATCH detects API changes, finds the affected code in your repo, explains the root cause, and proposes the fix.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
