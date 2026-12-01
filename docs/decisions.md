# Decision log

Record every non-obvious choice: **what** you chose, **why**, and **what you gave up**.
Interviewers love this file. It proves you made decisions instead of accepting defaults.

Format: `## D-NNN: Title` → Context · Decision · Alternatives · Consequences.

---

## D-001: Monorepo with `frontend/` and `backend/`

- **Context:** Two apps in two languages that change together (an API change often needs a UI change).
- **Decision:** One repository, two top-level folders.
- **Alternatives:** Two repos (more overhead keeping them in sync); Turborepo/Nx (overkill for 2 apps).
- **Consequences:** One PR can change both sides; CI runs two jobs.

## D-002: Supabase for auth, JWT verified by FastAPI

- **Context:** Need secure sign-up/login fast; building password storage yourself is risky.
- **Decision:** Supabase Auth issues JWTs; FastAPI verifies them with Supabase's public keys (JWKS),
  falling back to the shared HS256 secret for legacy projects.
- **Alternatives:** Auth.js (auth lives inside Next.js, so the Python backend would still need its own
  verification); Clerk (paid at scale); roll our own (security risk).
- **Consequences:** The backend never sees passwords. Each request is verified locally (fast,
  stateless). Supabase is a dependency for login.

## D-003: Keep a local `users` table keyed by the Supabase user id

- **Context:** Future tables (projects, specs) need a foreign key to a user.
- **Decision:** Lazily create a `users` row on the first authenticated request.
- **Alternatives:** Reference Supabase's `auth.users` directly (couples us to Supabase's schema and
  breaks local Docker Postgres); a database trigger (hidden magic, harder to test).
- **Consequences:** Simple and testable. The email is re-synced on each visit.

## D-004: uv for Python dependencies

- **Decision:** uv instead of pip + venv or Poetry.
- **Why:** One fast tool that installs Python itself, manages the virtualenv and writes a lockfile.

## D-005: Async SQLAlchemy + asyncpg

- **Why:** FastAPI is async. Later steps call slow external services (LLM, GitHub), and async lets
  one server handle many such waits concurrently.
- **Trade-off:** Slightly more complex code (`await`, async sessions) than sync SQLAlchemy.

## D-006: Frontend runs natively, not in Docker, during development

- **Why:** File watching through Docker on Windows is slow; `npm run dev` reloads instantly.
  Postgres and Redis run in Docker because installing them natively is messier.

## D-007: Entry point at `backend/app/main.py`

- **Context:** The brief's tree shows `backend/main.py`.
- **Decision:** Put it inside the `app` package (`uvicorn app.main:app`) so all imports are
  `from app...`, which is the FastAPI convention.

## D-008: Claude instead of OpenAI for the LLM

- **Decision:** Claude Opus 5.5 for diagnosis/agent work, Sonnet 5.5 for file ranking, Haiku 5.5
  for cheap extraction. Embeddings via a dedicated embedding provider.
- **Why:** Strong multi-step tool use for the agent; tiering keeps cost proportional to difficulty.
- **Note:** LLM calls go through a thin provider interface so models can be swapped.
