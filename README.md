# TaskBoard

A simplified full-stack Kanban board built as a monorepo with a **React + Vite** frontend, an **Express + TypeScript** backend API, and **Supabase** (PostgreSQL + Auth with Row Level Security).

## Folder Structure

```text
taskboard/
├── frontend/    # React, Vite, React Router, Tailwind CSS, @dnd-kit
├── backend/     # Node.js, Express, TypeScript, Zod, Supabase per-request client
├── database/    # SQL migration: tables, default-list trigger, privileges, RLS
├── .gitignore
└── README.md
```

### How the layers connect

`React page` → `frontend/src/services/api.ts` → `Express route` → `auth middleware` → `controller` → `service` → `Supabase PostgreSQL`

- The frontend talks to Supabase directly **only** for sign up, log in, log out, and session handling.
- All board, list, and card data goes through the Express API with `Authorization: Bearer <token>`.
- For every authenticated request, the backend verifies the JWT and creates a fresh per-request Supabase client using that token so Row Level Security applies to every query.

## Environment Variables

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

| Variable | Example | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Port for local Express server |
| `SUPABASE_URL` | `https://<ref>.supabase.co` | Your Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | `<publishable-key>` | Your Supabase publishable/anon key (never `service_role`) |
| `FRONTEND_URL` | `http://localhost:5173` | Exact allowed CORS origin |

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

| Variable | Example | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | `https://<ref>.supabase.co` | Your Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `<publishable-key>` | Your Supabase publishable/anon key |
| `VITE_API_URL` | `http://localhost:5000` | Base URL of the Express API |

Real `.env` files are ignored by `.gitignore`.

## Local Setup

1. **Set up Supabase**
   - Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).
   - Open **SQL Editor** and run `database/001_init.sql`.
   - Under **Authentication → URL Configuration**, add `http://localhost:5173/auth/callback` to **Redirect URLs**.

2. **Install dependencies and configure env files**

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   # Fill in your Supabase values in both .env files

   cd backend && npm install
   cd ../frontend && npm install
   ```

3. **Run both servers (in two terminals)**

   ```bash
   # Terminal 1 - Backend API (http://localhost:5000)
   cd backend
   npm run dev

   # Terminal 2 - Frontend app (http://localhost:5173)
   cd frontend
   npm run dev
   ```

## Scripts

Run inside `backend/` or `frontend/`:

```bash
npm run dev        # Start dev server
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript strict check
npm run build      # Build for production
```

## API Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `GET` | `/api/boards` | Bearer token | List all boards for the signed-in user |
| `POST` | `/api/boards` | Bearer token | Create a board (trigger adds To Do, In Progress, Done) |
| `GET` | `/api/boards/:id` | Bearer token | Fetch a board with its lists and cards |
| `PATCH` | `/api/boards/:id` | Bearer token | Rename a board |
| `DELETE` | `/api/boards/:id` | Bearer token | Delete a board |
| `POST` | `/api/boards/:id/cards` | Bearer token | Create a card in a list |
| `PATCH` | `/api/cards/:id/move` | Bearer token | Move/reorder a card using midpoint positioning |

Errors are returned as `{ "error": "message" }` with status `400`, `401`, `404`, or `500`.

## Deployment (Vercel — Two Projects, One GitHub Repo)

1. Push the `taskboard/` project to a GitHub repository.
2. **Backend Vercel project**
   - Import the repo with **Root Directory** set to `backend`.
   - Set environment variables: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `FRONTEND_URL` (temporarily set to `http://localhost:5173` until the frontend URL exists).
   - Deploy and confirm `https://<backend>.vercel.app/api/health` returns `{"status":"ok","service":"taskboard-backend"}`.
3. **Frontend Vercel project**
   - Import the same repo with **Root Directory** set to `frontend`.
   - Set environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_API_URL` (`https://<backend>.vercel.app`).
   - Deploy (`frontend/vercel.json` rewrites SPA routes so refreshing `/boards/:id` never 404s).
4. **Update CORS origin**
   - In the backend Vercel project, update `FRONTEND_URL` to `https://<frontend>.vercel.app` and redeploy.
5. **Update Supabase Auth URL settings**
   - Set **Site URL** to `https://<frontend>.vercel.app`.
   - Ensure **Redirect URLs** includes both:
     - `https://<frontend>.vercel.app/auth/callback`
     - `http://localhost:5173/auth/callback`
