# PATCH frontend

Next.js 16 (App Router) + TypeScript + Tailwind + shadcn/ui. Auth via Supabase.

```bash
cp .env.example .env.local   # fill in Supabase URL + publishable key
npm install
npm run dev                  # http://localhost:3000
```

| Path | What it is |
|---|---|
| `app/` | Pages and routes. Folder = URL, `page.tsx` = page, `route.ts` = API handler |
| `components/ui/` | shadcn/ui components (copied into the repo, so you own and can edit them) |
| `lib/supabase/` | Supabase clients for browser, server, and the session-refresh proxy |
| `lib/api.ts` | Helper that calls the FastAPI backend with the user's token |
| `proxy.ts` | Runs before each request: refreshes the session, guards `/dashboard` |
| `types/` | TypeScript shapes of backend responses |

See [../docs/step-1-guide.md](../docs/step-1-guide.md) for a full walkthrough.
