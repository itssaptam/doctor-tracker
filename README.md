# Doctor Tracker

**Live demo: [doctor-tracker-saptam.vercel.app](https://doctor-tracker-saptam.vercel.app)**

## Live demo

| | |
| --- | --- |
| App | https://doctor-tracker-saptam.vercel.app |
| API health check | https://doctor-tracker-backend-drab.vercel.app/api/health |
| Admin email | `admin@doctortracker.dev` |
| Admin password | Shared with the submission |

The demo runs on Vercel (Next.js frontend and Express API as separate projects) with MongoDB Atlas, and is loaded with fictional demo data (see [About the demo data](#database--seeding)). Light, dark and system themes are available from the sidebar.

## Description

Doctor Tracker is a secure admin portal for clinics and hospital groups to manage their doctors and the patients under each doctor's care. Administrators sign in, register doctors, add or remove patients from a doctor's list, and manage every patient record from one searchable, filterable, paginated view. A live analytics dashboard turns the data into answers at a glance: how many doctors and patients there are, how registrations are trending, which doctors carry the heaviest caseload, and which conditions and departments drive demand.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router, TypeScript), Tailwind CSS 4, TanStack Query 5, Recharts 3 |
| Backend | Node.js + Express 5 (standalone REST API), Zod validation, JWT auth |
| Database | MongoDB with Mongoose 9 |

```
doctor-tracker/
├── backend/                 Express REST API
│   ├── src/
│   │   ├── config/          env validation, DB connection
│   │   ├── models/          Mongoose schemas + indexes (User, Doctor, Patient)
│   │   ├── validators/      Zod request schemas
│   │   ├── middleware/      auth (JWT + roles), validation, error handling
│   │   ├── controllers/     route handlers
│   │   ├── routes/          REST routes
│   │   └── utils/           search tokens, pagination helpers, ApiError
│   └── scripts/             seed data, zero-install local MongoDB
├── frontend/                Next.js client
│   └── src/
│       ├── app/             routes: / (landing), /login, /dashboard, /doctors, /doctors/[id], /patients
│       ├── proxy.ts         route protection (redirects signed-out users)
│       ├── components/      reusable UI (DataTable, Modal, Pagination, FilterBar, …) + layout
│       ├── features/        auth, dashboard, doctors, patients (views + data hooks)
│       ├── hooks/           URL-synced filters, debounce
│       └── lib/             API client, types, query keys, formatters
└── docs/screenshots/
```

## Setup guide

**Prerequisites:** Node.js 20+ and a MongoDB instance. A local install, Docker or MongoDB Atlas all work. If you have none of these, step 3 starts a local MongoDB for you.

1. **Install dependencies**

   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Configure environment variables.** Each app ships an `.env.example`:

   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env.local
   ```

   In `backend/.env`, replace `JWT_SECRET` with a long random string (`openssl rand -hex 32`). The default `MONGODB_URI` points at a local development database, `doctor-tracker-dev` (see [Database & seeding](#database--seeding)). `ADMIN_EMAIL` / `ADMIN_PASSWORD` set the demo admin account the seed script creates.

3. **Start MongoDB** (skip this if you already have one running):

   ```bash
   cd backend && npm run db:local
   ```

   This downloads a `mongod` binary on first run, serves it on `127.0.0.1:27017` and keeps data in `backend/.mongo-data`. Leave it running.

4. **Seed the demo admin and demo data** (28 doctors, 650 patients spread over the past year):

   ```bash
   cd backend && npm run seed
   ```

   Use `npm run seed:reset` to wipe and regenerate the development demo data.

5. **Run the API** (http://localhost:4000):

   ```bash
   cd backend && npm run dev
   ```

6. **Run the frontend** (http://localhost:3000):

   ```bash
   cd frontend && npm run dev
   ```

7. Open http://localhost:3000 and sign in with the demo admin:

   | Email | Password |
   | --- | --- |
   | `admin@doctortracker.dev` | `Admin@12345` (development default from `.env.example`) |

For production, run `npm run build && npm start` in `frontend/`, and `npm start` with `NODE_ENV=production` in `backend/`. In production the API cookie is marked `Secure` and indexes are synced at startup. See [Database & seeding](#database--seeding) before the first deploy.

## Database & seeding

**Separate databases.** Development and production never share a database.

| Environment | `MONGODB_URI` | Where it is set |
| --- | --- | --- |
| Development | `mongodb://127.0.0.1:27017/doctor-tracker-dev` | `backend/.env` |
| Production | its own database, e.g. `mongodb+srv://…/doctor-tracker` | the hosting platform's environment variables only |

**Starting or deploying never changes data.** `npm start` and `npm run dev` only connect to MongoDB (and in production sync indexes, which touches indexes, not records). Seeding only runs when you invoke it by hand. Every seed run first prints the database it is about to use.

| Command | What it does | Safety |
| --- | --- | --- |
| `npm run seed` | Creates the demo admin if it doesn't exist. In development, adds demo data if the database has no doctors or patients. | Never deletes anything. Never overwrites an existing admin's password (pass `--reset-admin-password` to do that deliberately). In production, demo data is skipped. |
| `npm run seed:reset` | Wipes doctors and patients and regenerates the demo data. Development only. | Refused when `NODE_ENV=production`, and refused on any database whose name doesn't end in `-dev` or `-test`. |
| `npm run seed:demo` | Opt-in for production demos: adds the demo data. | Only inserts into a database with no doctors or patients; never deletes. |

**Demo admin in production.** `ADMIN_PASSWORD` must be set in the production environment. The seed refuses the public example password `Admin@12345` unless you set `ALLOW_PUBLIC_DEMO_PASSWORD=true`, for a demo deployment whose credentials you share with reviewers.

**First production deploy**

1. Create a production database (e.g. MongoDB Atlas) and set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` on the API host. Set `API_URL` on the frontend host before it builds.
2. Run `npm run seed` once to create the admin. Add `npm run seed:demo` only if the deployment should show demo data.
3. Deploy. Later deploys and restarts leave the data as it is.

**About the demo data.** Every record is fictional and generated by a fixed-seed generator, so a reset always gives the same data. Names are unique, emails use the reserved `.example` domain, and phone numbers use the `555-01xx` range reserved for fiction. Conditions match each doctor's specialization, pediatric patients are under 18 (and have no email), doctors only work at hospitals that offer their specialty, and registrations spread across the past 12 months with recent growth. This keeps the dashboard, search, filters and pagination meaningful.

### API overview

All endpoints are under `/api`. Everything except `/health`, `/public/summary` and `/auth/login` requires an authenticated admin.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/login`, `/auth/logout` | Start / end a session (httpOnly cookie) |
| GET | `/auth/me` | Current user |
| GET | `/doctors?page&limit&search&specialization&hospital&from&to&sort` | Paginated, filtered doctor list with patient counts |
| POST | `/doctors` | Create a doctor |
| GET | `/doctors/meta`, `/doctors/options` | Filter values; lightweight picker list |
| GET | `/doctors/:id` | Doctor profile + patient count |
| GET | `/doctors/:id/stats` | Caseload insights: total, new in 30 days, average age, top conditions |
| GET / POST | `/doctors/:id/patients` | List / add patients for a doctor |
| DELETE | `/doctors/:id/patients/:patientId` | Remove a patient from a doctor's list |
| GET | `/patients?page&limit&search&condition&gender&doctor&from&to&sort` | Paginated, filtered patient list |
| GET | `/patients/meta` | Distinct conditions |
| PATCH / DELETE | `/patients/:id` | Edit / delete a patient |
| GET | `/stats/overview?days=7\|30\|90\|365&tz` | Dashboard analytics |
| GET | `/public/summary` | Public headline counts for the landing page (doctors, patients, hospitals, specializations, conditions; no personal data) |

Errors share one shape: `{ "error": { "message", "details?": { field: message } } }`. The status codes are 400 for validation errors, 401/403 for auth, 404 for missing records and 409 for duplicates.

## System architecture

```
 Browser ──► Next.js (frontend, :3000) ──/api/* rewrite──► Express API (:4000) ──► MongoDB
             │ proxy.ts: redirect to /login                │ helmet, CORS, JSON limit
             │   when there is no session cookie           │ requireAuth (JWT) + requireRole('admin')
             │ Client components + TanStack Query          │ Zod validation → controllers
             │   cache, keepPreviousData, prefetching      │ indexed queries, parallel aggregations
```

**Data flow**

1. **Authentication.** The login form posts to `/api/auth/login`. Next.js rewrites the request to Express, which checks the bcrypt hash and sets a signed JWT in an `httpOnly`, `SameSite=Lax` cookie (`Secure` in production). A rate limiter blocks password guessing on this endpoint.
2. **Route protection, two layers.** `proxy.ts` (Next.js 16's renamed middleware) redirects visitors without a session cookie to `/login?next=…` before any page renders. That check is only optimistic: Express verifies the JWT and the admin role on every API request. If the API ever returns 401, for example because a token expired or was forged, the client clears the cookie and sends the user back to the login page.
3. **Reading data.** Pages are thin server components that wrap client "views". The views keep search, filters, sort and page in the URL, so state survives reloads and links can be shared. A TanStack Query hook turns those URL values into a cached request. Typing in search boxes is debounced, the previous page stays on screen while the next one loads, and the next page is prefetched.
4. **Writing data.** Mutations (add doctor, add/edit/delete patient) go through Zod validation on the server. Field errors come back as `details` and appear inline under the right inputs. On success, the related query groups (doctors, patients, stats) are invalidated, so lists, counts and charts update without a page reload.
5. **Analytics.** `/stats/overview` runs about ten small aggregations in parallel. Each one starts from an index or from collection metadata, and the client fills gaps in the timeline in the user's own time zone.

**Indexes**

| Collection | Index | Serves |
| --- | --- | --- |
| doctors | `email` (unique) | duplicate protection |
| doctors | `createdAt`, `{specialization, createdAt}`, `{hospital, createdAt}`, `name` | default sort, date ranges, filters, A–Z sort |
| doctors / patients | `searchTokens` (multikey) | prefix search (see below) |
| patients | `{doctor, createdAt}` | a doctor's patient list, per-doctor counts |
| patients | `createdAt`, `{condition, createdAt}`, `{gender, createdAt}`, `name` | sorting, date ranges, filters, timeline stats |

## Technical decisions

### 1. Indexed prefix search with search tokens instead of `$regex: /term/i` or `$text`

The usual way to search MongoDB is a case-insensitive, unanchored regex on each field. That pattern can't use an index, so every search scans the whole collection and gets slower as data grows. MongoDB's `$text` index is fast, but it only matches whole words: typing "jo" will not find "John", which breaks search-as-you-type.

Instead, each doctor and patient stores a `searchTokens` array of lower-cased words: name parts, email and its pieces, phone, hospital, specialization or condition. A pre-validate hook keeps the array in sync. The array has a multikey index. A query such as `"sha car"` becomes `{ searchTokens: { $all: [/^sha/, /^car/] } }`. Anchored, case-sensitive prefix regexes turn into index range scans, so search supports partial words and multiple terms while staying index-backed. `explain()` confirms an `IXSCAN`: one seeded query examined 29 documents instead of all 650. The trade-off is a slightly larger document and index. For full fuzzy or relevance-ranked search at large scale, the next step would be Atlas Search.

### 2. TanStack Query + URL state instead of Redux or React Context

Almost all the state in this app is server state: lists, counts and analytics that live in MongoDB. Redux or Context would mean hand-writing caching, loading flags, de-duplication and refetching after every mutation, and a Context that changes value re-renders every component that consumes it. TanStack Query is built for server state:

- **Caching and de-duplication.** Each list is cached under its exact filter combination (`queryKeys` in `lib/query-keys.ts`), so going back to an earlier page or filter shows instantly.
- **Smooth pagination.** `keepPreviousData` keeps the current rows on screen, dimmed, while the next page loads instead of flashing a skeleton. The next page is also prefetched.
- **Targeted invalidation.** Adding a patient invalidates only the `doctors`, `patients` and `stats` query groups, so counts and charts stay correct with no manual syncing.

UI state that should survive a reload or be shareable (search, filters, sort, page, dashboard range) lives in the URL through a small `useUrlFilters` hook. Purely local state, such as which modal is open, stays in `useState`. There is no global store, re-renders stay limited to the component that subscribes, and a filtered view can be bookmarked or sent to a colleague.

**Other decisions in brief**

- **A separate Express API behind a Next.js rewrite.** The spec asks for a standalone backend. Rewriting `/api/*` through Next.js keeps the browser on one origin, so the auth cookie needs no CORS setup and `proxy.ts` can see it to protect routes.
- **Native `<dialog>` for modals.** The browser provides focus trapping, the top layer, Escape-to-close and focus return, without extra libraries.
- **Code-split charts.** Recharts loads in its own chunk through `next/dynamic`, so the Doctors and Patients pages never download the chart library.

## Visual evidence

### Landing page

![Landing page](docs/screenshots/landing-desktop.png)

### Desktop

| Dashboard | Doctors |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard-desktop.png) | ![Doctors](docs/screenshots/doctors-desktop.png) |

| Doctor detail & patients | Patients |
| --- | --- |
| ![Doctor detail](docs/screenshots/doctor-detail-desktop.png) | ![Patients](docs/screenshots/patients-desktop.png) |

| Sign in | Add doctor |
| --- | --- |
| ![Login](docs/screenshots/login-desktop.png) | ![Add doctor](docs/screenshots/add-doctor-desktop.png) |

### Dark mode

| Dashboard | Doctor profile |
| --- | --- |
| ![Dashboard in dark mode](docs/screenshots/dashboard-dark-desktop.png) | ![Doctor profile in dark mode](docs/screenshots/doctor-detail-dark-desktop.png) |

### Mobile

| Dashboard | Doctors | Patients | Navigation |
| --- | --- | --- | --- |
| ![Dashboard mobile](docs/screenshots/dashboard-mobile.png) | ![Doctors mobile](docs/screenshots/doctors-mobile.png) | ![Patients mobile](docs/screenshots/patients-mobile.png) | ![Menu mobile](docs/screenshots/menu-mobile.png) |

## Scalability notes

- List endpoints run the page query and `countDocuments` in parallel with lean, projected reads. Patient counts for a page of doctors come from one `$in` + `$group` aggregation on the `{doctor, createdAt}` index, not one query per row.
- Dashboard totals use `estimatedDocumentCount()`, which reads collection metadata and does not scan documents. The per-doctor grouping is computed once and feeds both the top-doctors chart and the specialization breakdown through `$facet`.
- The API is stateless (JWT), so it can scale horizontally behind a load balancer. For very large collections, the next step would be cursor-based pagination in place of `skip`.
