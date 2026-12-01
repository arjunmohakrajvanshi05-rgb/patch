# Architecture

*Living document: update it at the end of every step.*

## System overview (as of Step 1)

```
 ┌──────────────────────────┐       ┌───────────────────────┐
 │  Browser                 │──────►│  Supabase Auth        │
 │  (Next.js pages)         │ login │  issues JWTs          │
 └────────────┬─────────────┘       └───────────┬───────────┘
              │ cookies (session)               │ public keys (JWKS)
              ▼                                 ▼
 ┌──────────────────────────┐ Bearer ┌───────────────────────┐
 │  Next.js server (Vercel) │──JWT──►│  FastAPI (Render)     │
 │  proxy.ts, server comps  │        │  verifies JWT, routes │
 └──────────────────────────┘        └───────────┬───────────┘
                                                 │ SQLAlchemy (asyncpg)
                                                 ▼
                                     ┌───────────────────────┐
                                     │  PostgreSQL + pgvector│
                                     └───────────────────────┘
```

## Components

| Component | Responsibility | Lives in |
|---|---|---|
| Next.js frontend | UI, login flow, session refresh, calls backend with the user's JWT | `frontend/` |
| Supabase Auth | Sign-up, login, password storage, issuing and refreshing JWTs | Supabase (hosted) |
| FastAPI backend | Business logic and API. Trusts a request only after verifying its JWT | `backend/app/` |
| PostgreSQL | App data (users now; projects, specs, code index later) | Docker locally, Supabase in prod |
| Redis | Background job queue (from Step 4) | Docker locally |

## Request flow: "show my dashboard"

1. Browser requests `/dashboard`. `proxy.ts` runs first, asks Supabase if the session cookie is
   valid (refreshing it if expired), and redirects to `/login` if there is no user.
2. The dashboard server component reads the access token from the session.
3. It calls `GET {API_URL}/api/me` with `Authorization: Bearer <token>`.
4. FastAPI's `get_current_user` dependency verifies the token's signature (Supabase JWKS), expiry,
   audience and issuer. Failure: **401**.
5. `get_or_create_user` loads the user's row, creating it on first visit.
6. The JSON response is rendered on the dashboard.

## Backend layering

```
routes (app/api/routes)    HTTP in/out only: parse, call service, return schema
   │
services (app/services)    business logic, reusable by routes AND future agent tools
   │
models (app/models)        database tables (SQLAlchemy)
schemas (app/schemas)      API contracts (Pydantic)
core (app/core)            config, auth: cross-cutting concerns
```

## Failure modes

| Failure | What happens |
|---|---|
| Database down | `/health` returns `database: "unavailable"` (still 200). DB-backed routes return 500 |
| Supabase JWKS unreachable | Token verification fails, so 401. Keys are cached, so short blips are absorbed |
| Backend down | Dashboard shows "Could not reach the backend"; public pages unaffected |
| Supabase keys missing in frontend | Login page shows setup instructions instead of crashing |
