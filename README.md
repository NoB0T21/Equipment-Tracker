# Equipment Tracker

A full-stack equipment management application to add, view, edit, soft-delete, search, and filter equipment (`name`, `category`, `status`, maintenance dates, and assignments) with real-time WebSocket synchronization.

## Features

- **Authentication & Session Guards:** Register, login, and logout using `RS256` JWTs stored in `httpOnly` cookies (`ARt325-JWT`). Protected routes automatically redirect unauthenticated users to `/login`, and authenticated users visiting `/login` or `/register` redirect to `/dashboard`.
- **Equipment Management:** Create, view, partially update (`PATCH`), and soft-delete (`deleted_at`, `updated_by`, `updated_at`) equipment records.
- **Dashboard Search & Filters:** Live search across name, serial number, vendor, location, and description, plus category (`type`) and `status` filter dropdowns in the header and 1-click inline status updates in the table.
- **Real-Time Updates (WebSockets):** Broadcasts `equipment:created`, `equipment:updated`, and `equipment:deleted` events after database writes succeed. The handshake verifies both the auth cookie and request origin; the header shows a **Live / Reconnecting** indicator, invalidates TanStack Query caches on events, refetches on reconnect, and disconnects on logout.

## Tech Stack

### Frontend (`frontend/`)
- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **TanStack Query v5** (`@tanstack/react-query`)
- **React Router v7** (`react-router-dom`)
- **Axios** + **Zod v4**

### Backend (`backend/`)
- **Node.js 26** + **Express v5** + **TypeScript**
- **PostgreSQL** (`pg` connection pool) + **Prisma 7** (`@prisma/client`, `@prisma/adapter-pg`)
- **ws** (WebSocket server on `/ws`)
- **bcrypt** + **jsonwebtoken** (`RS256`) + **Zod v4**
- **Nodemon** + **tsx** (dev watch)

## Prerequisites

- **Node.js** `v26+` and **npm**
- **PostgreSQL** running locally or remotely (database name e.g. `equipment_tracker`)
- **Python 3** and **OpenSSL** (to run `backend/generate_keys.py` for JWT RS256 keys)

## Getting Started

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:

```bash
cp .env.example .env
```

Update `DATABASE_URL` in `backend/.env` to match your PostgreSQL connection:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/equipment_tracker?schema=public"
```

Generate the RS256 private/public keys into `backend/.env` (preserves your existing `.env` values):

```bash
python3 generate_keys.py
```

Generate the Prisma Client and apply database tables (via Prisma migrations or the SQL scripts in `backend/SQL/`):

```bash
npx prisma generate
npx prisma migrate dev --name init
```

Start the backend development server (http://localhost:5000):

```bash
npm run dev
```

### 2. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

Ensure `frontend/.env` points to the backend URL:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend development server (http://localhost:5173):

```bash
npm run dev
```

## Available Scripts

### Backend (`backend/`)
- `npm run dev` — Run with `nodemon` + `tsx`
- `npm run build` — Compile TypeScript to `dist/`
- `npm run start` — Run compiled production server (`node dist/index.js`)

### Frontend (`frontend/`)
- `npm run dev` — Start Vite dev server
- `npm run build` — Type-check (`tsc -b`) and build production bundle to `dist/`
- `npm run preview` — Preview the production build locally

## API & WebSocket Endpoints

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Health check | No |
| `POST` | `/api/auth/register` | Register a new user and set JWT cookie | No |
| `POST` | `/api/auth/me` | Login and set JWT cookie | No |
| `GET` | `/api/auth/me` | Verify active session | Yes |
| `GET` | `/api/auth/logout` | Clear JWT cookie | Yes |
| `GET` | `/api/equipment?search=&type=&status=` | List equipment with search & filters | Yes |
| `POST` | `/api/equipment` | Create new equipment | Yes |
| `GET` | `/api/equipment/:id` | Get equipment details by ID | Yes |
| `PATCH` | `/api/equipment/:id` | Partial update (fields or status) | Yes |
| `DELETE` | `/api/equipment/:id` | Soft-delete equipment | Yes |
| `WS` | `/ws` | Real-time events (`equipment:created`, `equipment:updated`, `equipment:deleted`) | Cookie + Origin |
