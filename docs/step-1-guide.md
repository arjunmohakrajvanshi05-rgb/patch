# Step 1: Foundation, the complete guide

This guide assumes you're new to all of this. Read each part in order, run every command
yourself, and don't skip the **"What just happened?"** boxes: they're what you'll need when
someone asks you to explain your project.

**By the end of Step 1 you will have:**

- All developer tools installed and working
- PATCH running on your machine: a FastAPI backend, a Next.js frontend, and a Postgres database
- Working sign-up / login (Supabase), with the backend verifying who you are
- Tests and linting that run automatically on GitHub for every push
- The landing page live on the internet at a public URL
- Your product research started (competitors, target user, wireframes)

**Time:** a few sessions. Installing and account setup takes the longest the first time.

---

## Contents

0. [The big picture: what are we building?](#part-0-the-big-picture)
1. [Install the tools](#part-1-install-the-tools)
2. [Create your accounts](#part-2-create-your-accounts)
3. [Tour of the project](#part-3-tour-of-the-project)
4. [Run the database and backend](#part-4-run-the-database-and-backend)
5. [Set up Supabase (login)](#part-5-set-up-supabase-login)
6. [Run the frontend and log in](#part-6-run-the-frontend-and-log-in)
7. [Tests and linting](#part-7-tests-and-linting)
8. [Git and GitHub](#part-8-git-and-github)
9. [Continuous Integration](#part-9-continuous-integration-ci)
10. [Deploy the frontend to Vercel (your live URL)](#part-10-deploy-the-frontend-to-vercel)
11. [Optional: deploy the backend to Render](#part-11-optional-deploy-the-backend-to-render)
12. [Product work](#part-12-product-work)
13. [Done checklist and "explain it" questions](#part-13-done-checklist)
14. [Troubleshooting](#part-14-troubleshooting)

---

## Part 0: The big picture

PATCH is a **web application** made of several programs that talk to each other:

```
   YOU (browser)
       │
       ▼
 ┌─────────────┐   "who are you?"   ┌──────────────┐
 │  FRONTEND   │ ─────────────────► │  SUPABASE    │  handles passwords,
 │  Next.js    │ ◄───────────────── │  AUTH        │  gives you a "token"
 └─────┬───────┘     token (JWT)    └──────────────┘
       │ request + token
       ▼
 ┌─────────────┐
 │  BACKEND    │  checks the token is genuine, then does the real work
 │  FastAPI    │  (later: parsing API specs, calling the AI, reading GitHub)
 └─────┬───────┘
       ▼
 ┌─────────────┐
 │  DATABASE   │  remembers things (users now; projects, specs... later)
 │  PostgreSQL │
 └─────────────┘
```

### Glossary

Come back to this whenever a word is unfamiliar.

| Term | Meaning |
|---|---|
| **Frontend** | The part users see: pages, buttons, forms. Runs (mostly) in the browser. |
| **Backend** | The server-side program with the logic and data. Users never see its code. |
| **API** | A set of URLs a program exposes so other programs can talk to it. Our backend *is* an API. |
| **Endpoint** | One URL + method of an API, e.g. `GET /api/me`. |
| **HTTP method** | The verb of a request: `GET` (read), `POST` (create), `PUT/PATCH` (update), `DELETE`. |
| **Status code** | The number in a response: `200` OK, `401` not logged in, `404` not found, `500` server crashed. |
| **JSON** | The text format APIs use to send data: `{"name": "PATCH", "version": 1}`. |
| **Database** | Organised long-term storage. Postgres stores data in **tables** (like spreadsheets). |
| **Migration** | A versioned script that changes the database's structure (e.g. "create users table"). |
| **Auth** | Authentication (*who are you?*) + authorization (*what may you do?*). |
| **JWT** | "JSON Web Token": a signed piece of text proving who you are. Like a tamper-proof wristband. |
| **Environment variable** | A setting given to a program from outside its code (passwords, URLs). Lives in `.env` files locally. |
| **Dependency / package** | Code written by others that we install and use (e.g. FastAPI). |
| **Terminal / shell** | The text window where you type commands. On Windows we use **PowerShell**. |
| **Repository (repo)** | A project folder tracked by **Git**, which records every change. |
| **Container (Docker)** | A lightweight, isolated box running a program with everything it needs. We run Postgres in one. |
| **Deploy** | Put your app on a server on the internet so others can use it. |
| **CI** | Continuous Integration: robots that run your tests on every change. |
| **localhost** | "This computer". `http://localhost:3000` = a server running on your own machine, port 3000. |
| **Port** | A numbered "door" on a computer. Each server listens on one (frontend 3000, backend 8000, DB 5432). |

---

## Part 1: Install the tools

You already have **Node.js 24** (it runs the frontend). You need five more things.

### 1.1 Open PowerShell

Press the **Windows key**, type `PowerShell`, and open **Windows PowerShell**.
Everything in grey code blocks below is a command: paste it and press **Enter**.

We'll install with **winget**, Windows' built-in package manager (an "app store for the
terminal"). It downloads from each tool's official publisher.

### 1.2 Git: version control

**What:** Records every change to your code so you can see history, undo mistakes, and
collaborate. **GitHub** is a website that hosts Git repositories.

```powershell
winget install --id Git.Git -e
```

(`--id` picks the exact package, `-e` means exact match. Accept any prompts.)

### 1.3 uv: Python and its packages

**What:** One fast tool that installs Python itself, creates an isolated **virtual environment**
for the project, and installs packages. It replaces `pip`, `venv` and `pyenv`.

> **Why not install Python from python.org?** You can, but uv can manage Python versions per
> project, which avoids "works on my machine" problems. Your current `python` command is a
> placeholder that opens the Microsoft Store. It isn't a real install.

```powershell
winget install --id astral-sh.uv -e
```

### 1.4 Docker Desktop: run Postgres in a container

**What:** Runs programs inside "containers". Instead of installing PostgreSQL directly on Windows
(messy to configure and uninstall), we run it inside a container with one command.

```powershell
winget install --id Docker.DockerDesktop -e
```

Then:

1. **Restart your computer.**
2. Open **Docker Desktop** from the Start menu. Accept its terms, and skip sign-in (not required).
3. If it asks to install or update **WSL 2** (Windows Subsystem for Linux), say yes. Docker uses
   it to run Linux containers. You already have WSL.
4. Wait until the bottom-left of Docker Desktop shows **"Engine running"** (green).

> Docker Desktop is free for personal use, education and small businesses.

### 1.5 VS Code: the code editor

**What:** Where you'll read and edit code. It has a built-in terminal, Git integration and extensions.

```powershell
winget install --id Microsoft.VisualStudioCode -e
```

### 1.6 GitHub CLI (optional, but makes Part 8 easier)

```powershell
winget install --id GitHub.cli -e
```

### 1.7 Close and reopen PowerShell, then verify

Newly installed programs only show up in **new** terminal windows. Close PowerShell, open a new
one, and run:

```powershell
git --version; uv --version; docker --version; node --version; code --version; gh --version
```

Every line should print a version number. If one says "not recognized", see [Troubleshooting](#part-14-troubleshooting).

### 1.8 Install Python through uv

```powershell
uv python install 3.13
```

### 1.9 Tell Git who you are

Every commit is stamped with a name and email. Use the email of your GitHub account (or GitHub's
private "noreply" address from GitHub → Settings → Emails).

```powershell
git config --global user.name "Your Name"
```

```powershell
git config --global user.email "you@example.com"
```

```powershell
git config --global init.defaultBranch main
```

### 1.10 Test Docker

```powershell
docker run --rm hello-world
```

You should see "Hello from Docker!". That message means Docker downloaded a tiny image, started a
container, printed the message, and deleted the container (`--rm`).

### 1.11 Open the project in VS Code

```powershell
code "C:\Users\HP\mini project\patch"
```

(Quotes are needed because the path contains a space.) VS Code will suggest some extensions in
the bottom-right corner. Click **Install All**. The list is in `.vscode/extensions.json`.

**Open VS Code's terminal** with `` Ctrl+` `` (the key above Tab). From now on, run commands
there. It starts in the project folder automatically. Click the **+** in the terminal panel to
open more terminals; you'll need two or three at once.

---

## Part 2: Create your accounts

All free. Use the same email for each to keep things simple. **You** create these; never share
passwords with anyone (including AI tools).

| Service | What it does for PATCH | Sign up |
|---|---|---|
| **GitHub** | Hosts your code; runs CI | github.com |
| **Supabase** | Login system + hosted Postgres database | supabase.com, "Start your project" (sign in with GitHub is easiest) |
| **Vercel** | Hosts the frontend (your live URL) | vercel.com, sign up with GitHub |
| **Render** *(optional, Part 11)* | Hosts the backend | render.com, sign up with GitHub |

---

## Part 3: Tour of the project

Open the Explorer in VS Code (top-left icon) and follow along.

```
patch/
├── frontend/              Next.js app (what users see)
│   ├── app/               PAGES: folder name = URL
│   │   ├── page.tsx           "/"            landing page
│   │   ├── layout.tsx         wraps every page (fonts, <html>)
│   │   ├── login/page.tsx     "/login"       sign in / sign up form
│   │   ├── dashboard/page.tsx "/dashboard"   first private page
│   │   └── auth/              route handlers (no UI): email callback, sign-out
│   ├── components/        reusable UI pieces (ui/ = shadcn components)
│   ├── lib/               helpers: env vars, Supabase clients, backend fetch
│   ├── types/             TypeScript shapes of backend responses
│   ├── proxy.ts           runs before every request: refreshes login, guards pages
│   ├── package.json       list of JS dependencies + scripts (dev, build, lint)
│   └── .env.example       template for your secret settings
│
├── backend/               FastAPI app (logic + data)
│   ├── app/
│   │   ├── main.py            creates the app, registers routes
│   │   ├── core/config.py     reads settings from .env
│   │   ├── core/auth.py       verifies login tokens  ← most important file of Step 1
│   │   ├── db/session.py      database connection
│   │   ├── models/            database tables as Python classes
│   │   ├── schemas/           shapes of API requests/responses
│   │   ├── services/          business logic
│   │   ├── api/routes/        the endpoints: /health, /api/me
│   │   ├── agents/  tools/    empty for now: the AI agent arrives in Step 7
│   ├── alembic/           database migrations
│   ├── tests/             automated tests
│   ├── pyproject.toml     list of Python dependencies + tool settings
│   └── Dockerfile         recipe to package the backend for deployment
│
├── docs/                  you are here
├── .github/workflows/     CI configuration
├── docker-compose.yml     starts Postgres + Redis with one command
├── .gitignore             files Git must never track (secrets, installed packages)
└── README.md              the project's front page on GitHub
```

> **Tip:** every source file starts with a comment explaining what it does and why. Reading the
> code is part of this guide. Open `backend/app/core/auth.py` now and read its top comment.

---

## Part 4: Run the database and backend

### 4.1 Start Postgres

Make sure Docker Desktop is running, then in the VS Code terminal (in `patch/`):

```powershell
docker compose up -d db
```

> **What just happened?**
> `docker compose` read `docker-compose.yml`, saw the `db` service, downloaded the
> `pgvector/pgvector:pg17` image (Postgres 17 with the pgvector extension we'll need for AI
> search in Step 4), and started it. `-d` means "detached", so it runs in the background.
> It's now listening on `localhost:5432` with user `patch`, password `patch`, database `patch`.

Check it:

```powershell
docker compose ps
```

The `db` row should say **healthy** after a few seconds.

### 4.2 Install the backend's dependencies

```powershell
cd backend
```

```powershell
uv sync
```

> **What just happened?**
> uv read `pyproject.toml`, created a **virtual environment** in `backend/.venv` (a private
> Python install just for this project, so different projects can't conflict), installed
> FastAPI, SQLAlchemy and the rest, and wrote **`uv.lock`**, which records the exact version of
> every package. **Commit `uv.lock`**: it guarantees CI and production install exactly what you
> tested with.

### 4.3 Create your `.env`

```powershell
Copy-Item .env.example .env
```

Leave `SUPABASE_URL` as-is for now; you'll fill it in during Part 5. Open `backend/.env` in
VS Code to see what's inside. Each line is explained in the file.

> **Why `.env` and not in the code?** Secrets in code end up on GitHub, where bots scan for leaked
> keys within minutes. `.env` is listed in `.gitignore`, so Git never uploads it. `.env.example`
> *is* committed: it documents which settings exist, without real values.

### 4.4 Create the database tables (migrations)

```powershell
uv run alembic upgrade head
```

You should see `Running upgrade  -> 0001, create users table`.

> **What just happened?**
> `uv run` runs a command inside the project's virtual environment. **Alembic** looked at
> `alembic/versions/`, saw migration `0001` hadn't been applied to this database yet, and ran it,
> creating the `users` table. It also records "0001 applied" in a table called `alembic_version`,
> so it never runs twice. When you change models later, you'll generate migration `0002`, and
> so on. It's Git, but for your database structure.

### 4.5 Start the backend

```powershell
uv run uvicorn app.main:app --reload
```

You'll see `Uvicorn running on http://127.0.0.1:8000`. **Leave this terminal running.**

> **What just happened?**
> **Uvicorn** is the web server: it listens on port 8000 and passes each HTTP request to
> **FastAPI**, which routes it to the right Python function. `app.main:app` = "the variable `app`
> in `app/main.py`". `--reload` restarts the server whenever you save a file. Use it only in
> development.

### 4.6 Explore it

Open these in your browser:

- **http://localhost:8000/health** returns `{"status":"ok","version":"0.1.0","database":"ok"}`
- **http://localhost:8000/docs** is interactive documentation FastAPI generated automatically from
  the code. Expand `GET /api/me` and click **Try it out → Execute**. You get **401 Unauthorized**,
  because you didn't send a token. That's correct: the door is locked.

> **Concept: FastAPI dependencies.** Look at `app/api/routes/me.py`. The function's parameters
> `current: CurrentUserDep` and `db: DbSession` aren't passed by you. FastAPI *injects* them: it
> runs `get_current_user` (checks the token) and `get_db` (opens a database session) **before** your
> function runs. If the token is bad, your function never runs at all. This pattern ("dependency
> injection") keeps every endpoint short and makes security impossible to forget.

---

## Part 5: Set up Supabase (login)

### 5.1 Create a project

1. supabase.com → **Dashboard** → **New project**.
2. Name: `patch`. **Database password:** click *Generate*, then **save it in a password manager**;
   you'll need it in Part 11. Region: the one closest to you.
3. Wait about 2 minutes while it provisions.

### 5.2 Get your project URL and publishable key

1. Click **Connect** at the top of the project page, or go to **Project Settings**.
2. Find the **Project URL**, which looks like `https://abcdefghijkl.supabase.co`.
3. **Project Settings → API Keys**: copy the **Publishable key** (starts with `sb_publishable_`).
   Older projects show an **anon** key instead; that works too.

> **Is it safe to put the publishable key in the frontend?** Yes. It's designed to be public: it
> identifies your project but grants nothing beyond what a logged-out visitor may do. The
> **secret** key (`sb_secret_...` / `service_role`) is the dangerous one. **Never** put it in the
> frontend or commit it. We don't need it in Step 1.

### 5.3 Fill in the `.env` files

**Backend:** in `backend/.env` set:

```
SUPABASE_URL=https://YOUR-REF.supabase.co
```

**Frontend:**

```powershell
cd ..\frontend
```

```powershell
Copy-Item .env.example .env.local
```

Edit `frontend/.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

### 5.4 Check how your project signs tokens

**Project Settings → JWT Keys** (sometimes "JWT Signing Keys"):

- If the current key is **ECC (P-256)** or **RSA**: you're done. The backend downloads the
  public key automatically from `https://YOUR-REF.supabase.co/auth/v1/.well-known/jwks.json`.
  Open that URL in your browser: it's public JSON. That's the point: anyone can *verify*
  tokens, but only Supabase can *create* them.
- If it says **Legacy HS256 (shared secret)**: either switch to the new signing keys (there's a
  migrate/rotate option on that page), or copy the legacy **JWT secret** into
  `SUPABASE_JWT_SECRET` in `backend/.env`. Treat that one like a password.

### 5.5 Auth settings for local development

**Authentication → URL Configuration:**

- **Site URL:** `http://localhost:3000`
- **Redirect URLs:** add `http://localhost:3000/**`

**Authentication → Sign In / Providers → Email:** for now, **turn off "Confirm email"**.
Supabase's built-in email sender only allows a few emails per hour, which you'll hit while
testing. Turn it back on before real users arrive (and set up a real email provider then).

**Restart the backend** (Ctrl+C in its terminal, then run the uvicorn command again) so it picks
up the new `.env`.

---

## Part 6: Run the frontend and log in

In a **new terminal** (keep the backend running in the other):

```powershell
cd frontend
```

```powershell
npm install
```

```powershell
npm run dev
```

> **What just happened?**
> `npm install` read `package.json` and downloaded dependencies into `node_modules/` (it's huge
> and git-ignored; `package-lock.json` pins versions, like `uv.lock`). `npm run dev` runs the
> `dev` script, which starts Next.js's development server on port 3000 with instant reload.

Open **http://localhost:3000**:

1. You see the landing page. Click **Get started**.
2. Click **"No account? Create one"**, enter an email + password (8+ characters), and submit.
3. You land on **/dashboard**, showing a JSON block with your user `id`, `email` and `created_at`.

**🎉 That JSON block proves the whole chain works:**

```
Browser ──login──► Supabase ──JWT──► Next.js server ──Bearer JWT──► FastAPI
                                                                      │ verifies signature
                                                                      ▼
                                                     Postgres: INSERT INTO users ...
```

### Concepts to understand here

**Server components vs client components.** In Next.js's App Router, components run **on the
server** by default. They can read cookies and call the backend directly, and they send zero
JavaScript to the browser. `app/login/page.tsx` starts with `"use client"` because it needs
interactivity (typing, clicking), so it runs **in the browser**. Rule of thumb: server by default,
client only when you need state or event handlers.

**`proxy.ts` (formerly "middleware").** Runs before every page request. It refreshes the login
session (access tokens expire after about an hour; a refresh token gets a new one) and redirects
logged-out visitors away from `/dashboard`.

**`<Suspense>` in the dashboard.** Next.js 16 pre-builds as much of each page as possible. The
user-specific part (who you are, your data) can't be pre-built, so it's wrapped in
`<Suspense>`: the page frame appears instantly, and the personal part streams in a moment later.

**Look at it from the outside:** open your browser's DevTools (F12) → **Application → Cookies →
localhost**. You'll see `sb-...-auth-token` cookies. That's your session. Delete them and refresh
`/dashboard`: you're sent to `/login`.

**Try breaking it on purpose:** stop the backend (Ctrl+C) and refresh the dashboard. You get a
friendly error, not a crash. Start it again and the page recovers. Designing for failure like
this is something you'll be asked about.

---

## Part 7: Tests and linting

In the backend terminal (stop the server with Ctrl+C first, or open another terminal and `cd backend`):

```powershell
uv run pytest -v
```

You should see **10 passed**. Open `backend/tests/test_auth.py` while they run: each test sends a
differently-broken token (expired, wrong signature, `Token` instead of `Bearer`...) and checks
the backend rejects it. These are the same kinds of failures PATCH will diagnose for other
people's APIs.

> **How do tests run without Supabase or Postgres?** `tests/conftest.py` swaps the database for a
> temporary SQLite file and signs test tokens with a fake secret. Tests that need no outside
> services are fast, reliable, and run anywhere, including CI.

**Linting** catches bugs and style problems without running the code:

```powershell
uv run ruff check .
```

```powershell
uv run ruff format .
```

Frontend (in `frontend/`):

```powershell
npm run lint
```

```powershell
npm run build
```

`npm run build` creates the optimized production version, exactly what Vercel will run. If it
builds locally, it'll build on Vercel.

---

## Part 8: Git and GitHub

### 8.1 Concepts

- A **commit** is a saved snapshot of all tracked files, with a message describing the change.
- A **branch** is a line of commits. `main` is the primary one. Later, you'll make a branch per
  feature and merge it into `main` through a **pull request (PR)**, the same flow PATCH itself
  will use to propose fixes.
- **`.gitignore`** lists what Git ignores: `.env` (secrets), `node_modules/` and `.venv/`
  (re-creatable, huge).

### 8.2 Create the repository locally

In the `patch/` folder (`cd ..` from `backend` or `frontend`):

```powershell
git init
```

```powershell
git status
```

`git status` lists files Git sees. **Check that no `.env` or `.env.local` appears** (only
`.env.example`). If a real `.env` shows up, stop and fix `.gitignore` before continuing.

```powershell
git add .
```

```powershell
git commit -m "Step 1: project foundation"
```

> `git add .` stages everything (chooses what goes in the snapshot); `git commit` saves it.

### 8.3 Put it on GitHub

**With the GitHub CLI (easiest):**

```powershell
gh auth login
```

Choose GitHub.com → HTTPS → login with a web browser, and follow the prompts. Then:

```powershell
gh repo create patch --public --source . --push
```

**Or with the website:** github.com → **New repository** → name `patch`, Public, **don't**
add a README (you have one). Then run the two commands GitHub shows under "push an existing
repository":

```powershell
git remote add origin https://github.com/YOUR-USERNAME/patch.git
```

```powershell
git push -u origin main
```

Refresh the GitHub page: your code and README are there.

**Also:** edit `LICENSE` and replace `YOUR NAME` with your name, and update the "GitHub" link in
`frontend/components/site-header.tsx` to your repo URL. Then commit:

```powershell
git add .; git commit -m "Add name to license and repo link"; git push
```

### 8.4 Daily Git loop

```powershell
git status
```

```powershell
git add .
```

```powershell
git commit -m "Describe what you changed and why"
```

```powershell
git push
```

Commit small and often. A good message says *what* and *why*: "Verify JWT issuer to reject tokens
from other Supabase projects", not "fix stuff".

---

## Part 9: Continuous Integration (CI)

Your push already triggered CI. On GitHub, open your repo → **Actions** tab. You'll see a
workflow run called **CI** with two jobs:

- **backend:** installs uv, runs `uv sync --locked` (fails if `uv.lock` is out of date),
  `ruff check`, `ruff format --check`, `pytest`
- **frontend:** `npm ci` (clean install from the lockfile), `npm run lint`, `npm run build`

Green ✓ = good. Red ✗ = click it, read the log, fix locally, push again.

> **What just happened?** GitHub read `.github/workflows/ci.yml`, started fresh Linux virtual
> machines, and ran your checks on them. This catches "works on my machine" problems and
> stops broken code from reaching `main` unnoticed. Later you can require a green CI before PRs
> can merge (repo Settings → Branches → branch protection rules).

---

## Part 10: Deploy the frontend to Vercel

This is Step 1's headline deliverable: **a live URL**.

1. vercel.com → **Add New… → Project** → **Import** your `patch` repo (authorize GitHub if asked).
2. **Root Directory:** click *Edit* and choose **`frontend`**. This matters, because the repo root
   isn't a Next.js app; `frontend/` is.
3. Framework preset: **Next.js** (auto-detected).
4. **Environment Variables:** add the same three from your `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_API_URL`: for now keep `http://localhost:8000`; change it in Part 11 if you
     deploy the backend.
5. Click **Deploy**. About a minute later you get a URL like `https://patch-abc123.vercel.app`. 🎉

**Tell Supabase about your live site:** Supabase → Authentication → URL Configuration:

- **Site URL:** your Vercel URL
- **Redirect URLs:** add `https://YOUR-APP.vercel.app/**` (keep the localhost one too)

From now on, **every push to `main` redeploys automatically**, and every PR gets its own preview URL.

> Login works on the live site. The dashboard will say it can't reach the backend until you do
> Part 11. That's expected, and the page handles it gracefully.

---

## Part 11: Optional: deploy the backend to Render

Do this now if you have the energy, or at the start of Step 2. Render's free plan works, but
**free services sleep after ~15 minutes idle** and take ~1 minute to wake on the next request.
That's fine for development and demos.

### 11.1 Get your Supabase database connection string

Locally you use Docker Postgres; in production you'll use the Postgres that comes with your
Supabase project.

Supabase → **Connect** (top of project) → **Connection string** → choose **Session pooler**
(port **5432**). It looks like:

```
postgresql://postgres.abcdefghijkl:[YOUR-PASSWORD]@aws-0-eu-west-1.pooler.supabase.com:5432/postgres
```

Replace `[YOUR-PASSWORD]` with the database password from 5.1.

> **Why "Session pooler"?** The "Direct connection" uses IPv6, which many hosts (including Render)
> can't reach. The "Transaction pooler" (port 6543) doesn't support the prepared statements our
> driver uses. Session pooler works everywhere.
> **Special characters** in the password (like `@`, `#`, `/`) must be URL-encoded (`@` → `%40`),
> or the URL breaks.

### 11.2 Create the web service

1. render.com → **New → Web Service** → connect your `patch` repo.
2. **Root Directory:** `backend` · **Language/Runtime:** Docker · **Instance type:** Free
3. **Environment variables:**
   - `DATABASE_URL`: the connection string from 11.1 (our config converts `postgresql://` to the
     async driver automatically)
   - `SUPABASE_URL`: your project URL
   - `SUPABASE_JWT_SECRET`: only if you use the legacy secret (5.4)
   - `CORS_ORIGINS`: your Vercel URL, e.g. `https://patch-abc123.vercel.app`
   - `ENVIRONMENT`: `production`
4. **Advanced → Health Check Path:** `/health`
5. **Create Web Service.** Render builds the Dockerfile; on start it runs
   `alembic upgrade head` (creating the `users` table in Supabase) and then the server.

When it's live, open `https://YOUR-SERVICE.onrender.com/health`. You should see `"database": "ok"`.

### 11.3 Point the frontend at it

Vercel → your project → **Settings → Environment Variables** → set `NEXT_PUBLIC_API_URL` to
`https://YOUR-SERVICE.onrender.com` → **Deployments** → ⋯ on the latest → **Redeploy**
(`NEXT_PUBLIC_` variables are baked in at build time, so a rebuild is required).

Log in on your live site: the dashboard now shows your user record from the production database.

---

## Part 12: Product work

Open [`docs/product.md`](product.md) and complete it:

1. **Competitor study:** 5 products, same questions for each, then a one-paragraph positioning.
2. **Target user:** one specific sentence plus the three follow-up questions.
3. **Wireframes:** 5 screens (paper or excalidraw.com) saved in `docs/wireframes/`.

Commit it when done. This is worth as much as the code: it decides *what* PATCH should do.

---

## Part 13: Done checklist

- [ ] `git`, `uv`, `docker`, `node`, `code` all print versions
- [ ] `docker compose ps` shows `db` healthy
- [ ] http://localhost:8000/health shows `"database":"ok"`
- [ ] Sign up and log in locally; the dashboard shows your user JSON
- [ ] `uv run pytest` shows 10 passed; ruff and `npm run lint` are clean
- [ ] Code is on GitHub, with no `.env` files committed
- [ ] GitHub Actions CI is green
- [ ] Landing page live on Vercel, and login works there
- [ ] *(Optional)* Backend live on Render; the live dashboard shows your user
- [ ] `docs/product.md` filled in, with wireframes committed

### "Explain it" questions

You should be able to answer each of these out loud without looking. If you can't, re-read the
relevant part and the file's top comment.

1. What happens, step by step, between clicking "Sign in" and seeing your user JSON on the dashboard?
2. What is a JWT? Why can the backend trust it without asking Supabase on every request?
3. Name four ways a token can be invalid, and which test covers each.
4. Why is the publishable key safe in the browser but the secret key isn't?
5. What does `alembic upgrade head` do? What would you do to add a `name` column to users?
6. What happens if the database is down when someone opens `/health`? And `/api/me`?
7. What is CORS, and why does the backend need `CORS_ORIGINS`?
8. Why does the dashboard use `<Suspense>`?
9. What's the difference between `uv.lock`/`package-lock.json` and `pyproject.toml`/`package.json`?
10. Why do routes call services instead of containing the logic themselves?
11. At scale (10,000 users), what in this setup breaks first? *(Hints: Render free tier sleeping;
    DB connection limits; JWKS fetching is cached, so that one's fine.)*

---

## Part 14: Troubleshooting

| Problem | Fix |
|---|---|
| `'uv' is not recognized` (or git, docker...) | Close **all** terminals and VS Code, reopen. Still failing? Restart Windows. |
| `python` opens the Microsoft Store | Ignore it; use `uv run python`. To silence it: Settings → Apps → Advanced app settings → App execution aliases → turn off python.exe and python3.exe. |
| Docker: "cannot connect to the Docker daemon" / "pipe not found" | Docker Desktop isn't running. Open it and wait for "Engine running". |
| `docker compose up` says port 5432 is already in use | Something else (maybe a local Postgres) uses it. Stop it, or change the left side of `"5432:5432"` to `"5433:5432"` and update `DATABASE_URL` to `localhost:5433`. |
| `alembic upgrade head`: connection refused | Database container not running: `docker compose up -d db`, then `docker compose ps`. |
| `uv run ...` in the wrong folder: "No pyproject.toml found" | `cd backend` first. Check where you are with `pwd`. |
| `npm run dev`: port 3000 in use | Another dev server is running. Close it, or Next.js will offer port 3001. |
| Dashboard: "Could not reach the backend" | The backend isn't running, or `NEXT_PUBLIC_API_URL` is wrong. Restart `npm run dev` after editing `.env.local`. |
| Dashboard: "401 Unauthorized from /api/me" | `SUPABASE_URL` in `backend/.env` doesn't exactly match the frontend's, or your project uses the legacy HS256 secret and `SUPABASE_JWT_SECRET` isn't set (5.4). Restart the backend after editing `.env`. |
| Sign-up says "email rate limit exceeded" | Turn off "Confirm email" (5.5), or wait an hour. |
| Login page says Supabase isn't configured | `frontend/.env.local` is missing or misnamed. Restart `npm run dev` after creating it. |
| CI fails on `uv sync --locked` | `uv.lock` wasn't committed or is outdated: run `uv sync` in `backend/`, commit `uv.lock`, push. |
| CI fails on `ruff format --check` | Run `uv run ruff format .` locally, commit, push. |
| Execution policy error running `npm` in PowerShell | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then reopen the terminal. |

Stuck on something not listed? Copy the **full** error message (not a summary) and ask. The
exact text is usually what points to the cause.
