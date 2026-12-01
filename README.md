# PATCH

**An AI integration engineer that detects, diagnoses and helps fix broken APIs.**

When an API integration breaks or changes, PATCH identifies the problem, finds the affected
code, explains the root cause, and proposes the fix, opening a pull request only after you
approve it.

> 🚧 Under active development. Currently at **Step 1: Foundation**. See the [roadmap](#roadmap).

<!-- TODO: add a screenshot/GIF of PATCH diagnosing an error here -->

## The problem

Debugging a broken integration usually means jumping between logs, API docs, Postman, GitHub
and Stack Overflow. Typical causes: the API changed without notice, auth headers are wrong,
request/response schemas drifted, endpoints were deprecated, or rate limits were hit.
PATCH puts the error, the API spec and your code in one place and works out the cause.

## Architecture

```
 Next.js frontend (Vercel)
        │  HTTPS + Supabase JWT (Authorization: Bearer ...)
        ▼
 FastAPI backend (Render) ──► Claude API (diagnosis agent, Step 3+)
        │                 └─► GitHub API (Step 4+)
        ▼
 PostgreSQL + pgvector (Supabase)
```

Details: [docs/architecture.md](docs/architecture.md) · Decisions: [docs/decisions.md](docs/decisions.md)

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, TypeScript, Tailwind CSS, shadcn/ui |
| Backend | Python 3.13, FastAPI, SQLAlchemy 2 (async), Alembic |
| Database | PostgreSQL 17 + pgvector |
| Auth | Supabase Auth (JWT verified by the backend) |
| AI | Claude (Anthropic API), LangGraph (from Step 7) |
| Tooling | uv, Docker Compose, Ruff, ESLint, GitHub Actions |
| Hosting | Vercel (frontend), Render (backend), Supabase (DB + auth) |

## Run locally

Prerequisites: Git, Node.js 24+, [uv](https://docs.astral.sh/uv/), Docker Desktop.
First time? Follow [docs/step-1-guide.md](docs/step-1-guide.md), which explains every step.

```bash
# 1. Database
docker compose up -d db

# 2. Backend  (http://localhost:8000/docs)
cd backend
cp .env.example .env        # then fill in SUPABASE_URL
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload

# 3. Frontend (http://localhost:3000), in a second terminal
cd frontend
cp .env.example .env.local  # then fill in the Supabase values
npm install
npm run dev
```

Tests: `cd backend && uv run pytest` · Lint: `uv run ruff check .` and `npm run lint`

## Demo use case

*Coming in Step 6:* an API renames `customer.phone` to `customer.phone_number`. PATCH detects
the breaking change, finds every file that sends `phone`, explains the issue and opens a PR with
the fix after you approve it.

## Roadmap

- [x] **Step 1:** Foundation: repo, auth, backend + frontend skeleton, CI, landing page
- [ ] **Step 2:** API intelligence: OpenAPI upload, parsing, spec browser
- [ ] **Step 3:** AI debugger: paste an error, get a root cause + fix
- [ ] **Step 4:** GitHub code intelligence: repo indexing, API-call extraction, search
- [ ] **Step 5:** Root cause analysis across error + spec + code
- [ ] **Step 6:** API change detection (hero feature)
- [ ] **Step 7:** Agentic workflow with tools (LangGraph)
- [ ] **Step 8:** Patch generation with approval
- [ ] **Step 9:** Automatic pull requests after approval
- [ ] **Step 10:** Launch

## License

[MIT](LICENSE)
