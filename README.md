# TaskFlow — To-Do List Web Application

A production-ready, secure, and responsive To-Do List & Task Management web application built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Supabase** (Authentication + PostgreSQL + Row Level Security).

## Features

- **Secure Authentication (Supabase Auth)**
  - Email and password registration and login with form validation
  - Persistent authenticated sessions across browser refreshes
  - Protected routes redirecting unauthenticated users to `/login`
  - Clear error handling for invalid credentials, duplicate accounts, and network errors
  - Password update and one-click logout from the sidebar or profile page
- **Task List Management**
  - Create, view, rename, and delete custom lists (with confirmation dialogs)
  - Live open-task count displayed beside every list in the sidebar and on dashboard cards
  - Database-level cascading deletion removes all tasks when a parent list is deleted
- **Task Management**
  - Add, inline-edit, delete (with confirmation), mark completed, and reopen tasks
  - Clear visual distinction between open and completed tasks (custom checkboxes, strikethrough styling, and a collapsible Completed section)
  - Real-time unfinished task counts persisted directly to PostgreSQL
- **Database-Enforced Security (PostgreSQL RLS)**
  - Strict Row Level Security enabled and forced on `profiles`, `lists`, and `tasks`
  - Composite foreign key `(list_id, user_id)` plus RLS `EXISTS` checks guarantee tasks can only belong to lists owned by the authenticated user
  - Frontend uses only the public `anon` key — never the `service_role` key
- **Responsive Modern UI**
  - Clean commercial dashboard design for desktop and mobile (slide-over navigation drawer on small screens)
  - Polished loading, empty, error, and toast feedback states

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript 5.7, React Router 7 |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS v4, Lucide Icons |
| Authentication | Supabase Auth |
| Database | PostgreSQL via Supabase |
| Testing | Vitest, React Testing Library, jsdom |
| Deployment | Vercel (SPA rewrites & security headers via `vercel.json`) |

---

## Project Structure

```text
taskflow-todo-app/
├── public/
│   └── favicon.svg
├── scripts/
│   ├── seed-judges-account.mjs        # Seeds Judges' demo account via Supabase Auth + RLS
│   └── verify-live-rls.mjs            # Live 2-user RLS isolation & CRUD verification script
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql     # Tables, composite ownership FK, triggers, indexes
│   │   └── 002_row_level_security.sql # Privileges & strict RLS policies
│   └── seed_judges_demo.sql           # SQL alternative for seeding Judges' demo account
├── src/
│   ├── components/
│   │   ├── auth/                      # ProtectedRoute, PublicOnlyRoute
│   │   ├── layout/                    # Responsive AppLayout (sidebar + mobile drawer)
│   │   ├── lists/                     # ListFormModal (create / rename)
│   │   ├── tasks/                     # TaskItem (complete, reopen, inline edit, delete)
│   │   └── ui/                        # Button, Input, Modal, ConfirmDialog, Spinner, EmptyState
│   ├── contexts/                      # AuthContext, WorkspaceContext, ToastContext
│   ├── lib/                           # supabase.ts, validation.ts
│   ├── pages/                         # Login, Register, Dashboard, ListDetail, Profile
│   ├── services/                      # listsService, tasksService, profileService
│   ├── test/                          # Vitest + React Testing Library test suite
│   ├── types/                         # TypeScript database interfaces
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── .gitignore
├── package.json
├── vercel.json
└── README.md
```

---

## Environment Variables

Create a `.env` file in the project root based on `.env.example`:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Yes | Your Supabase project URL (`https://<project-ref>.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Yes | Your Supabase **public anon** API key |

> **Security Warning:** Never place your Supabase `service_role` key in `.env`, Vercel frontend environment variables, or any client-side code, and never commit `.env` to Git.

---

## Supabase Configuration

1. Create a new project in [Supabase](https://supabase.com/).
2. Open **SQL Editor** in your Supabase Dashboard and execute the migration files in order:
   1. `supabase/migrations/001_initial_schema.sql`
   2. `supabase/migrations/002_row_level_security.sql`
3. Go to **Authentication -> Providers -> Email** and ensure Email authentication is enabled.
   - *(Optional for smoother classroom/judging demos)*: You may disable **"Confirm email"** under **Authentication -> Providers -> Email** if you want newly registered users to be logged in immediately without clicking an email verification link. TaskFlow handles **both** modes seamlessly.
4. Go to **Authentication -> URL Configuration** and add:
   - **Site URL**: Your Vercel production URL (e.g., `https://your-app.vercel.app`) or `http://localhost:5173` for local development.
   - **Redirect URLs**:
     - `http://localhost:5173/**`
     - `https://your-app.vercel.app/**`
5. Go to **Project Settings -> API** and copy your **Project URL** and **anon public key** into `.env`.

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Edit .env and add your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY

# 3. Start the development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite local development server |
| `npm run build` | Run TypeScript type check (`tsc -b`) and production Vite build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the codebase |
| `npm run typecheck` | Run TypeScript strict compiler check |
| `npm test` | Run automated Vitest + React Testing Library test suite |
| `npm run seed:judges` | Seed the Judges' demo lists & tasks via authenticated Supabase API |
| `npm run verify:rls` | Run live 2-user RLS isolation and CRUD verification against Supabase |

---

## Deploying to Vercel

1. Push this repository to GitHub (make sure `.env` is ignored — `.gitignore` already excludes it).
2. Go to [Vercel](https://vercel.com/) -> **Add New Project** -> import your GitHub repository.
3. Verify build settings (auto-detected by Vercel):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add Environment Variables in Vercel (**Settings -> Environment Variables**):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**. Vercel automatically serves the app over **HTTPS** and applies SPA rewrites + security headers from `vercel.json`.
6. Copy your live Vercel URL (e.g., `https://taskflow-xxx.vercel.app`) and add it to Supabase **Authentication -> URL Configuration** (both Site URL and Redirect URLs).
7. Verify on the live HTTPS URL: register a test user, create a list, add/complete/reopen a task, refresh the page, and log out.

---

## Judges' Demonstration Account Setup

No hardcoded credentials are stored in this repository. Once you create your chosen judges' test account in Supabase (**Authentication -> Users -> Add User** with auto-confirm enabled, or by registering via the app):

### Option A: Seed via Node Script (Recommended)

In PowerShell:
```powershell
$env:JUDGES_EMAIL="your-judges-account@example.com"
$env:JUDGES_PASSWORD="YourChosenStrongPassword!"
npm run seed:judges
```

### Option B: Seed via Supabase SQL Editor

1. Open `supabase/seed_judges_demo.sql`.
2. Replace `'REPLACE_WITH_JUDGES_ACCOUNT_EMAIL'` with your judges' account email.
3. Execute the query in Supabase SQL Editor.

Both options create the exact required demonstration dataset:
- **Academic Tasks**: *Read lecture notes* (Completed), *Complete assignment* (Open), *Prepare presentation* (Open)
- **Personal Tasks**: *Exercise* (Completed), *Organise workspace* (Open)

---

## Verifying Row Level Security Against Live Supabase

After running both SQL migrations and creating two test users in Supabase Auth, run:

```powershell
$env:TEST_USER_A_EMAIL="user-a@example.com"
$env:TEST_USER_A_PASSWORD="PasswordA123!"
$env:TEST_USER_B_EMAIL="user-b@example.com"
$env:TEST_USER_B_PASSWORD="PasswordB123!"
npm run verify:rls
```

The script proves live against PostgreSQL that unauthenticated requests are blocked, User B cannot read/insert/update/delete User A's lists or tasks, and deleting a list cascades cleanly to its tasks.

---

## Known Limitations / Notes

- **External Accounts Required**: Live database persistence, real 2-user RLS verification, GitHub push, and Vercel deployment require connecting your own Supabase, GitHub, and Vercel accounts using the steps above.
- **Email Confirmation**: If Supabase's "Confirm email" setting is enabled, newly registered users must click the verification link in their inbox before logging in.
