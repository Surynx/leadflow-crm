# LeadFlow CRM

Smart Lead Management, Simplified.

**LeadFlow** is an internal CRM built for Edstellar and Invensis Learning to centralize customer enquiries from websites, phone calls, emails, and referrals—replacing manual Excel workflows with role-based access, historical notes, follow-up tracking, and CSV exports.

## Features

- **Authentication & RBAC:** Email/password login with `bcrypt` password hashing, `httpOnly` cookie-based JWT auth, and Admin/Staff role protection.
- **Dashboard:** Total leads, today's follow-up count (IST), leads by website, and leads by status with Recharts bar charts.
- **Lead Management:** Create, edit, search (debounced), filter (website, status, source), inline status updates, Admin-only deletion, and safe CSV export (protected against CSV formula injection).
- **Lead Details & Historical Notes:** Full lead profile, quick status updates, next follow-up scheduling, AI lead summary & next-action suggestion (Gemini, no customer PII sent, graceful fallback when unavailable), and permanent notes with author and IST timestamps.
- **Follow-ups:** Overdue (highlighted in red) and today's scheduled follow-ups computed using `Asia/Kolkata` (IST) day boundaries, with quick status updates and rescheduling.
- **Websites (Admin-only):** Add, edit, activate/deactivate, and delete websites (blocked when leads exist). Newly added websites automatically appear in dropdowns, filters, dashboard, and exports.
- **User Management (Admin-only):** Add, edit, reset passwords, and activate/deactivate staff accounts.

## Tech Stack

JavaScript only (ES6+, no TypeScript) in a monorepo with `frontend/` and `backend/`.

- **Frontend:** React, Vite, Tailwind CSS v4, shadcn/ui, TanStack Query, Axios, React Router DOM, React Hook Form, Zod, Recharts, Lucide React
- **Backend:** Node.js, Express 5 (ESM), PostgreSQL, Prisma ORM (`v6.19.3`), JWT (`httpOnly` cookie), bcrypt, Zod, Google Gemini (`@google/genai`), Helmet, CORS, cookie-parser

## Project Structure

```text
leadflow-crm/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/        # env & Prisma client
│   │   ├── constants/     # routes, status codes, roles, cookies, messages
│   │   ├── controllers/
│   │   ├── middlewares/   # auth, role (requireAdmin / requireStaff), error
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/         # response, AppError, jwt, password, IST date, csv
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── prisma.config.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # layout, sidebar, forms, WebsiteSelect, ui/
│   │   ├── config/        # env
│   │   ├── constants/     # routes, roles, leads
│   │   ├── context/       # AuthContext
│   │   ├── hooks/         # TanStack Query hooks & useDebounce
│   │   ├── lib/           # cn() helper
│   │   ├── pages/         # Login, Dashboard, Leads, LeadDetails, FollowUps, Websites, Users
│   │   ├── services/      # Axios instance & API calls
│   │   ├── utils/         # IST date helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── jsconfig.json
│   └── package.json
├── AI_LOG.md
└── README.md
```

## Prerequisites

- **Node.js** `>= 20` (developed on Node `v22`)
- **npm** `>= 10`
- **PostgreSQL** database (local PostgreSQL or a cloud instance like Aiven)

## Getting Started (Development)

### 1. Clone the repository

```bash
git clone https://github.com/Surynx/leadflow-crm.git
cd leadflow-crm
```

### 2. Install dependencies

Open the repo root and install packages for both `backend` and `frontend`:

```bash
cd backend
npm install

cd ../frontend
npm install
```

### 3. Configure environment variables

Copy the example env files:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

Update `backend/.env`:

```env
PORT=5001
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL="postgresql://user:password@localhost:5432/leadflow?schema=public"
JWT_SECRET=your-strong-secret-here
JWT_EXPIRES_IN=1d
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Update `frontend/.env` (make sure the port matches `PORT` in `backend/.env`):

```env
VITE_API_URL=http://localhost:5001/api
```

> **Note:** On macOS, port `5000` is often used by AirPlay Receiver, which is why the default is `5001`.
> If using **Aiven for PostgreSQL**, paste your Aiven Service URI (keeping `?sslmode=require`) into `DATABASE_URL`.

### 4. Set up the database & seed test users

From the `backend/` directory:

```bash
cd backend

# Generate Prisma Client
npx prisma generate

# Apply existing migrations to your database
npx prisma migrate deploy

# Seed default Admin and Staff accounts (idempotent)
npm run seed
```

Default seeded accounts (can be overridden with `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_STAFF_EMAIL`, `SEED_STAFF_PASSWORD` in `backend/.env`):

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@leadflow.com` | `Admin@123` |
| **Staff** | `staff@leadflow.com` | `Staff@123` |

*(Optional)* To browse database tables visually:

```bash
cd backend && npx prisma studio
```

### 5. Run the application in development

Run backend and frontend in two separate terminals:

**Terminal 1 — Backend API**
```bash
cd backend
npm run dev
```
Runs at `http://localhost:5001` (health check: `GET http://localhost:5001/api/health`).

**Terminal 2 — Frontend App**
```bash
cd frontend
npm run dev
```
Runs at `http://localhost:5173`.

## API Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/login` | Public | Login & set `httpOnly` JWT cookie |
| `POST` | `/api/auth/logout` | Authenticated | Clear auth cookie |
| `GET` | `/api/dashboard` | Authenticated | Total leads, today's follow-ups (IST), leads by website & status |
| `GET` | `/api/websites` | Authenticated | List websites (`?activeOnly=true` optional) |
| `POST` | `/api/websites` | Admin | Create website |
| `PATCH` | `/api/websites/:id` | Admin | Update / activate / deactivate website |
| `DELETE` | `/api/websites/:id` | Admin | Delete website (blocked if leads exist) |
| `GET` | `/api/leads` | Authenticated | List leads (`search`, `status`, `source`, `websiteId`) |
| `GET` | `/api/leads/follow-ups` | Authenticated | Overdue & today's open follow-ups (IST) |
| `GET` | `/api/leads/export` | Authenticated | Export filtered leads as CSV (formula-injection safe) |
| `GET` | `/api/leads/:id` | Authenticated | Lead details with historical notes |
| `POST` | `/api/leads` | Authenticated | Create lead |
| `PATCH` | `/api/leads/:id` | Authenticated | Update lead |
| `PATCH` | `/api/leads/:id/status` | Authenticated | Update lead status |
| `PATCH` | `/api/leads/:id/follow-up` | Authenticated | Schedule / clear next follow-up date (IST) |
| `POST` | `/api/leads/:id/notes` | Authenticated | Add permanent historical note |
| `POST` | `/api/leads/:id/summary` | Authenticated | Generate AI summary & next action from recent notes |
| `DELETE` | `/api/leads/:id` | Admin | Delete lead |
| `GET` | `/api/users` | Admin | List staff accounts |
| `POST` | `/api/users` | Admin | Create staff account |
| `PATCH` | `/api/users/:id` | Admin | Update / reset password / toggle staff status |

## Useful Scripts

```bash
# Backend
cd backend
npm run dev      # Start Express server with Node --watch
npm start        # Start Express server
npm run seed     # Seed Admin and Staff test accounts

# Frontend
cd frontend
npm run dev      # Start Vite dev server
npm run build    # Build production bundle
npm run preview  # Preview production build
```

## AI Usage Log

See [AI_LOG.md](./AI_LOG.md) for an honest breakdown of how AI tools were used during development and review.
