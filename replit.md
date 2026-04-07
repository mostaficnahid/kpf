# KOMEKINI — B2B Foodservice Procurement Platform

## Overview

KOMEKINI is a full-stack B2B procurement platform for the food service industry in Bangladesh (Dhaka, BDT currency). Built on a pnpm workspace monorepo with TypeScript, React + Vite frontend, Express 5 + PostgreSQL + Drizzle ORM backend.

---

## Architecture

```
/artifacts/komekini        — React + Vite frontend (port from PORT env var)
/artifacts/api-server      — Express 5 REST API (port 8080)
/lib/api-client-react      — Orval-generated TanStack Query hooks + schemas
/lib/api-spec              — OpenAPI 3.0 spec (api.yaml)
/lib/db                    — Drizzle ORM schema + migrations + seed
```

---

## Stack

- **Monorepo**: pnpm workspaces
- **Node.js**: 24, **TypeScript**: 5.9
- **Frontend**: React 18, Vite, Tailwind CSS v4, shadcn/ui components, Recharts, Wouter (routing)
- **Backend**: Express 5, Pino logger (`req.log`)
- **ORM**: Drizzle ORM + `drizzle-zod`
- **Database**: PostgreSQL (Replit-managed, `DATABASE_URL` env var)
- **Auth**: Custom base64 token (`{userId, role}`) stored in `localStorage` as `komekini_token`; sent via `Authorization: Bearer <token>` header
- **API codegen**: Orval (generates from `/lib/api-spec/api.yaml`)
- **Validation**: Zod v4 (`zod/v4`)
- **Build**: esbuild (API server CJS bundle)

---

## Three Portals

| Portal | Entry URL | Demo Credentials |
|--------|-----------|-----------------|
| Admin | `/admin/dashboard` | admin@komekini.com / Admin@2026! |
| Buyer | `/buyer/dashboard` | thespiceroute@buyer.test / Buyer@2026! |
| Supplier | `/supplier/dashboard` | agrofreshsupplies@supplier.test / Supplier@2026! |

Login page auto-fills credentials with Quick Demo Login buttons.

---

## Database Schema (10 tables)

`zones`, `buyers`, `suppliers`, `users`, `sku_items`, `requests`, `request_lines`, `rfqs`, `rfq_lines`, `rfq_invitations`, `quotes`, `quote_lines`, `orders`, `order_lines`, `order_state_transitions`, `reporting_snapshots`

### Order State Machine (13 steps):
`request_received` → `rfq_created` → `rfq_sent_to_suppliers` → `quotes_received` → `quotes_evaluated` → `buyer_quote_sent` → `buyer_quote_approved` → `payment_pending` → `payment_received` → `fulfillment_in_progress` → `dispatched` → `delivered` → `pod_recorded` → `completed`

---

## Seed Data

- 7 zones (Dhaka), 5 buyers, 5 suppliers, 5 users, 20 SKU items
- 8 orders (various states), 1 RFQ with quotes

Re-seed: `pnpm --filter @workspace/db exec tsx src/seed.ts`

---

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Login (returns `{user, token}`) |
| GET | `/api/auth/me` | Current user |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/zones` | List zones |
| GET/POST | `/api/buyers` | List/create buyers |
| GET/PUT/PATCH | `/api/buyers/:id` | Get/update/approve buyer |
| GET/POST | `/api/suppliers` | List/create suppliers |
| GET/PUT/PATCH | `/api/suppliers/:id` | Get/update/approve supplier |
| GET/POST | `/api/requests` | List/create procurement requests |
| GET | `/api/requests/:id` | Get request detail |
| GET/POST | `/api/rfqs` | List/create RFQs |
| GET | `/api/rfqs/:id` | RFQ detail |
| POST | `/api/rfqs/:id/invite` | Invite suppliers to RFQ |
| GET/POST | `/api/quotes` | List/submit quotes |
| GET | `/api/orders` | List orders (filter: state, buyerId, supplierId) |
| POST | `/api/orders/:id/transition` | Advance order state machine |
| GET | `/api/sku-items` | List SKU catalog |
| GET | `/api/dashboard/admin` | Admin KPIs |
| GET | `/api/dashboard/buyer` | Buyer KPIs |
| GET | `/api/dashboard/supplier` | Supplier KPIs |
| GET | `/api/dashboard/gmv-trend` | 7-day GMV trend |
| GET | `/api/reports/snapshots` | Report snapshots |
| POST | `/api/reports/generate` | Generate snapshot |

---

## Frontend Pages

### Admin Portal (`/admin/...`)
- **Dashboard** — KPI cards (GMV today/30d, active orders, urgent, open RFQs, pending payment, buyers, requests today, disputes), GMV 7-day bar chart (Recharts), queue breakdown, recent orders table
- **Buyers** (`/admin/buyers`) — Table with status badges, approve action
- **Suppliers** (`/admin/suppliers`) — Table with score bars, approve action
- **RFQs** (`/admin/rfqs`) — RFQ table with status
- **Orders** (`/admin/orders`) — Full order table with state filter + transition actions
- **Reports** (`/admin/reports`) — GMV trend chart + snapshots table

### Buyer Portal (`/buyer/...`)
- **Dashboard** — KPIs (open requests, active orders, quote approvals needed, delivered)
- **My Requests** — Submit new requests (free-text), list with status/urgency
- **My Orders** — Order cards with progress bar (14-step state machine), highlight "Action Required"

### Supplier Portal (`/supplier/...`)
- **Dashboard** — KPIs (open invitations, quotes submitted, accepted, orders to fulfill)
- **RFQ Invitations** — Open RFQs to quote on, deadline countdown
- **My Quotes** — Submitted quotes with evaluation status

---

## Design

- Earthy saffron/amber palette with dark charcoal sidebar
- CSS variables in `artifacts/komekini/src/index.css`
- Sidebar nav is role-aware (only shows routes for the logged-in role)
- Skeleton loading states throughout

---

## Key Commands

```bash
pnpm run typecheck                              # Full typecheck across all packages
pnpm run build                                  # Build all packages
pnpm --filter @workspace/api-spec run codegen  # Regenerate API hooks from OpenAPI spec
pnpm --filter @workspace/db run push           # Push DB schema (dev only)
pnpm --filter @workspace/db exec tsx src/seed.ts  # Re-run seed data
pnpm --filter @workspace/api-client-react exec tsc --emitDeclarationOnly  # Rebuild API client declarations
```

---

## Vercel Deployment

Both the React frontend and the Express API are deployed on a **single Vercel project**.

### Architecture on Vercel

- **Frontend** — Vite production build → `artifacts/komekini/dist/` → served by Vercel CDN.
- **Backend** — `api/index.ts` exports the Express app as a Vercel serverless function.
- **Routing** — `vercel.json` rewrites:
  - `/api/:path*` → `api/index.ts` (Express handles all API routes)
  - Everything else → `index.html` (SPA client-side routing)

### Required Environment Variables (set in Vercel project settings)

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Neon, Supabase, Railway) |
| `SESSION_SECRET` | Random secret for token signing |
| `NODE_ENV` | Must be `production` |
| `DB_POOL_MAX` | _(optional)_ Connection pool limit, default 10; use 2–5 for serverless |

### Deploying

1. Push the repo to GitHub/GitLab.
2. Create a Vercel project, connect the repo. Vercel auto-detects `vercel.json`.
3. Set the environment variables above in Vercel → Settings → Environment Variables.
4. Run the DB schema migration: `pnpm --filter @workspace/db run push` (once, against your hosted DB, using `DATABASE_URL`).
5. Optionally seed: `pnpm --filter @workspace/db exec tsx src/seed.ts`.
6. Trigger a deploy — Vercel runs `pnpm --filter @workspace/komekini run build` and deploys `api/index.ts` as a serverless function.

### Key Files for Vercel

- `vercel.json` — build command, output dir, routing, CORS headers, cache headers
- `api/index.ts` — serverless function entry (exports Express app)
- `api/tsconfig.json` — TypeScript config for the function
- `.env.example` — documents all required env vars
- `.vercelignore` — excludes build artifacts and Replit-only files
- `artifacts/komekini/.env.development` — sets `VITE_API_BASE_URL=http://localhost:8080` for local dev

### Database on Vercel

Use a serverless-compatible Postgres provider:
- **Neon** (recommended — native serverless Postgres, free tier available)
- **Supabase** — use the "Transaction" pooler connection string
- **Railway** — standard TCP Postgres, set `DB_POOL_MAX=5`

---

## UI Design System

### Sidebar (`AppLayout.tsx`)
- Width: `w-[220px]`, dark background via `hsl(var(--sidebar))`
- Logo: small amber rounded square "K" icon + "KOMEKINI" text
- Active nav item: `hsl(var(--sidebar-primary))` background + 3px amber left-border accent
- Inactive items: 65% opacity sidebar foreground, hover 50% accent background
- User footer: avatar circle (initials), full name, colored role dot + label, logout icon
  - Admin roles: amber dot (`bg-amber-400`)
  - Buyer: sky-blue dot (`bg-sky-400`)
  - Supplier: emerald dot (`bg-emerald-400`)

### KPI Stat Cards (all three portals)
- No CardHeader — content-only layout with `pt-5 pb-5 px-5`
- Label: `text-xs uppercase tracking-wide text-muted-foreground`
- Value: `text-2xl font-bold leading-none`
- Icon: `w-9 h-9 rounded-lg` colored background badge (e.g. `bg-emerald-50` + `text-emerald-600`)
- Each portal's cards have distinct color schemes per metric type

### Auth Fix
- Logout redirects to `/login` (not `/` the landing page)

---

## Dev Notes

- Auth token is a plain base64 JSON string — not JWT; suitable for demo only
- Use `req.log.info()` not `console.log()` in API server (Pino)
- Numeric DB fields need `Number()` conversion before JSON serialization
- After changing OpenAPI spec + running codegen, rebuild api-client-react declarations
- Vite resolves packages via `exports` field (`.ts` source); tsc uses `dist/*.d.ts` declarations
- `VITE_API_BASE_URL` env var controls where the frontend calls the API:
  - In dev (`.env.development`): `http://localhost:8080`
  - In production (Vercel): not set → empty string → same-domain relative paths
- `DB_POOL_MAX` env var limits the pg connection pool (default 10; use 2–5 on Vercel serverless)

---

## Production-Readiness Fixes (April 2026)

### Backend (`artifacts/api-server/`)
- **`app.ts`**: Added global 404 handler and error handler middleware after routes
- **`routes/dashboard.ts`**: Buyer dashboard now decodes auth token → looks up `buyerId` from `usersTable` → filters orders/requests/rfqs by buyer. Supplier dashboard similarly filters by `supplierId` and uses real `compositeScore` from `suppliersTable`

### Frontend (`artifacts/komekini/`)
- **`App.tsx`**: Added `RequireAuth` component — shows full-page spinner while auth loads, redirects to `/login` if unauthenticated, redirects to correct dashboard if wrong role. All portal routes are now wrapped.
- **`pages/not-found.tsx`**: Replaced bare 404 with styled page (gradient 404 text, Go Back + Home buttons)
- **`components/supplier/QuoteSubmitDialog.tsx`**: Extracted shared dialog for submitting quotes (was previously inline and broken-routed)
- **`pages/supplier/SupplierInvitationsPage.tsx`**: Fixed broken `/supplier/quotes/submit/:rfqId` route — dialog now opens in-place with inline state
- **`pages/supplier/SupplierQuotesPage.tsx`**: Cleaned up, uses shared `QuoteSubmitDialog`
- **`pages/admin/OrdersPage.tsx`**: Removed unused `expandedOrder` state, `ChevronRight`, `useTransitionOrder` imports; added `Skeleton` for loading state
- **`pages/admin/SuppliersPage.tsx`**: Removed unused `Star` import
- **Page headings**: Standardized all portal page headings from `text-3xl` to `text-2xl`
- **Loading states**: Replaced bare "Loading..." text in table cells with `<Skeleton>` components across all admin/buyer/supplier pages
- **Dashboard loading**: Buyer and Supplier dashboards now show skeleton cards/grid instead of bare spinner text
