# KrishiHaat — Client Application

**KrishiHaat** is a full-stack, role-based **farm-to-home harvest pre-order platform** for Bangladesh. It connects verified farmer groups (**Operators**) directly with city buyers (**Users**), eliminating middlemen so farmers know demand and get paid upfront while buyers receive traceable seasonal harvests at fair prices. An **Admin** manages crop master data, verifies operators, and monitors platform analytics.

---

## Repositories & Deployment

- **Client Repository:** https://github.com/rakibhossendev/krishi-haat-client
- **Server Repository:** https://github.com/rakibhossendev/krishi-haat-server
- **Live Frontend URL:** Pending production deployment on Vercel (configured via `BETTER_AUTH_URL` and `NEXT_PUBLIC_API_URL`)

---

## Target Roles

| Role | Capabilities |
|---|---|
| **User (Buyer)** | Browse open harvest batches, filter/search by crop/district/price, pre-order in kilograms, pay via Stripe Checkout, track orders, view payment history, and ask the Gemini Harvest Assistant |
| **Operator (Farmer Group)** | Register with farm/group name, get verified by Admin, create harvest batches (with ImageBB upload & optional Gemini AI description generator), manage batch lifecycle (`open → dispatched → delivered` / `cancelled`), and view batch orders |
| **Admin** | Manage crop master data (CRUD), verify/unverify operators, manage/delete users, monitor all batches and Stripe transactions, and view platform-wide MongoDB aggregation charts |

---

## Key Features

- **Public Marketplace:** Hero landing page, 6 latest open harvests, How It Works, Why Buy From Farmers, About page, and `/batches` with URL-persisted search, category/district filters, sorting, and 9-per-page pagination.
- **Batch Details & Pre-Order Modal:** Full harvest breakdown, live stock availability progress bar, operator summary, and a Zod-validated pre-order modal calculating subtotal + delivery charge before redirecting to Stripe Checkout.
- **Authentication & Route Protection:** BetterAuth email/password + optional Google OAuth, `EdDSA` JWKS JWTs for Express API authorization, Next.js 16 `proxy.ts` + Server Component `DashboardLayout` guards, and a custom HTTP `403` Forbidden page (`app/forbidden.tsx`).
- **Role-Based Dashboards:** Dedicated **Buyer**, **Operator**, and **Admin** workspaces with real MongoDB aggregation statistics, Recharts visualizations, responsive data tables, confirmation modals, and a shared `/dashboard/profile` editor.
- **Google Gemini AI Features:**
  - `/assistant`: Authenticated Harvest & Marketplace Assistant grounded in live open batches and active crops.
  - `/dashboard/operator/add-batch`: Editable AI batch description generator supporting English and বাংলা (Bengali).

---

## Technologies Used

| Category | Packages / Tools |
|---|---|
| **Framework & Language** | Next.js `16.4.6` (App Router + Turbopack), React `19.3.1`, TypeScript `5` |
| **Styling & UI** | Tailwind CSS `v4`, shadcn/ui (`@base-ui/react`), `tw-animate-css`, `lucide-react`, `next-themes` |
| **Forms & Validation** | React Hook Form `^7.93.0`, `@hookform/resolvers`, Zod `^4.6.7` |
| **Authentication** | `better-auth` `^1.7.30` (`@better-auth/mongo-adapter` + `jwt()` plugin), `mongodb` `^7.10.1` |
| **Data Visualization & Motion** | `recharts` `^3.11.3`, `motion` `^15.0.3` |
| **Notifications** | `sonner` `^2.0.8` |
| **Code Quality** | ESLint `10` (`eslint-config-next`), Prettier `^3.10.1` (`prettier-plugin-tailwindcss`) |

---

## Installation & Local Setup

### Prerequisites
- Node.js `20+` and `npm`
- Running `krishi-haat-server` instance (default `http://localhost:4000`)
- MongoDB Atlas connection string

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/rakibhossendev/krishi-haat-client.git
cd krishi-haat-client

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env.local
# Fill in the required variables (see Environment Variables below)

# 4. Start development server
npm run dev

# 5. Build and run production bundle locally
npm run build
npm run start
```

### Available Scripts

| Script | Command | Purpose |
|---|---|---|
| `npm run dev` | `next dev` | Start Next.js development server (`http://localhost:3000`) |
| `npm run build` | `next build` | Build optimized production bundle |
| `npm run start` | `next start` | Serve production build locally |
| `npm run typecheck` | `tsc --noEmit` | Run strict TypeScript type checking |
| `npm run lint` | `eslint` | Run ESLint checks |
| `npm run format` | `prettier --write "**/*.{ts,tsx}"` | Format TypeScript and TSX files |

---

## Environment Variables

Configure these in `krishi-haat-client/.env.local` (never commit `.env.local`):

| Variable | Public (`NEXT_PUBLIC_`) | Required | Purpose | Example Placeholder |
|---|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Yes | Express backend base URL used by `lib/api/api-client.ts` | `http://localhost:4000` |
| `BETTER_AUTH_SECRET` | No (Server-only) | Yes | Secret key used by BetterAuth to sign sessions | `your-better-auth-secret` |
| `BETTER_AUTH_URL` | No (Server-only) | Yes | Canonical URL of the Next.js app for BetterAuth & JWKS | `http://localhost:3000` |
| `MONGODB_BASE_URL` | No (Server-only) | Yes | MongoDB connection string for BetterAuth adapter | `mongodb+srv://...` |
| `IMAGEBB_API_KEY` | No (Server-only) | Optional | Server-side ImageBB API key (if used by client route handlers) | `your-imgbb-key` |
| `GOOGLE_CLIENT_ID` | No (Server-only) | Optional | Google OAuth client ID (Google login stays disabled if omitted) | `your-google-client-id` |
| `GOOGLE_CLIENT_SECRET` | No (Server-only) | Optional | Google OAuth client secret | `your-google-client-secret` |
| `STRIPE_PUBLISHABLE_KEY` | No | Optional | Stripe publishable key placeholder (`pk_test_...`) | `pk_test_...` |

> Backend-only secrets (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GEMINI_API_KEY`) live exclusively in `krishi-haat-server/.env` and are never placed in the client.

---

## Project Structure

```text
krishi-haat-client/
├── app/
│   ├── (public)/               # Navbar + Footer layout (/, /about, /batches, /assistant, /login, /register, /payment/*)
│   ├── (dashboard)/dashboard/  # Protected role-based workspaces (user/, operator/, admin/, profile/)
│   ├── api/auth/[...all]/      # BetterAuth route handler & JWKS/token endpoints
│   ├── forbidden.tsx           # HTTP 403 Access Denied page
│   ├── not-found.tsx           # Custom 404 page
│   ├── layout.tsx              # Root layout, fonts (Inter & Fraunces), theme & Toaster
│   └── globals.css             # Tailwind v4 theme tokens & design system
├── components/
│   ├── ai/                     # Gemini Harvest Assistant chat panel
│   ├── auth/                   # ForbiddenView & GoBackButton
│   ├── batches/                # BatchCard, BatchGrid, PublicBatchesBrowser, BatchDetailsView, MyBatches*
│   ├── crops/                  # Admin CropsManager
│   ├── dashboard/              # DashboardShell, DashboardSidebar, DashboardHeader, DashboardOverview, Recharts
│   ├── forms/                  # LoginForm, RegisterForm, BatchForm, OrderForm, OrderModal, ProfileForm, CropFormModal
│   ├── layout/                 # Navbar, Footer, UserMenu, BrandLogo
│   ├── orders/                 # Buyer MyOrdersManager
│   ├── payments/               # Buyer MyPaymentsManager & AdminTransactionsManager
│   ├── sections/               # Hero, OpenHarvestBatches, HowItWorks, WhyBuyFromFarmers
│   ├── ui/                     # shadcn/ui base primitives
│   └── ui-mod/                 # Reusable ConfirmModal, EmptyState, SectionHeading, StatusBadge, TablePagination
├── hooks/                      # useDebounce, useSignOut
├── lib/
│   ├── api/                    # api-client.ts, api-error.ts, get-auth-token.ts
│   ├── config/                 # Server-only env-config.ts & db.config.ts
│   ├── schemas/                # Zod schemas for auth, batch, order, profile
│   ├── auth.ts                 # BetterAuth server configuration
│   ├── auth-client.ts          # BetterAuth React client
│   └── constants.ts            # Districts, categories, dashboard menus, API paths
├── types/                      # TypeScript DTOs mirroring server API envelopes
└── proxy.ts                    # Next.js 16 server-side route protection proxy
```

---

## Application Routes

### Public & Auth Routes
- `/` — Landing page (Hero, 6 open harvests, How It Works, Why Buy From Farmers)
- `/batches` — Public harvest marketplace with search, filters, sorting, and 9/page pagination
- `/batches/[id]` — Harvest batch details and pre-order trigger
- `/about` — Platform overview and mission
- `/assistant` — Gemini Harvest & Marketplace Assistant (prompts sign-in if unauthenticated)
- `/login`, `/register` — Authentication pages (authenticated users redirect to their dashboard)
- `/payment/success`, `/payment/cancel`, `/payment/fail` — Stripe checkout return pages

### Protected Dashboard Routes
- **Shared:** `/dashboard/profile`
- **Buyer (`user`):** `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/payments`
- **Operator (`operator`):** `/dashboard/operator`, `/dashboard/operator/add-batch`, `/dashboard/operator/my-batches`, `/dashboard/operator/my-batches/[id]`
- **Admin (`admin`):** `/dashboard/admin`, `/dashboard/admin/crops`, `/dashboard/admin/users`, `/dashboard/admin/batches`, `/dashboard/admin/transactions`

---

## Authentication & Authorization

1. **Session Management:** BetterAuth runs inside `app/api/auth/[...all]/route.ts` backed by `@better-auth/mongo-adapter`.
2. **Server-Side Route Guard:** `proxy.ts` and `app/(dashboard)/dashboard/layout.tsx` inspect the BetterAuth session cookie. Unauthenticated visitors on `/dashboard/*` redirect to `/login?redirect=...`. Authenticated users visiting another role's dashboard trigger Next.js `forbidden()` (HTTP `403`, rendered by `app/forbidden.tsx`).
3. **API Authorization:** `lib/api/get-auth-token.ts` fetches an `EdDSA` JWT (`{ email }` payload) from `GET /api/auth/token` and caches it in memory only. `krishi-haat-server` verifies the signature via JWKS and re-reads `role` and `isVerified` from MongoDB on every protected request.

---

## API Integration

All backend calls go through `lib/api/api-client.ts`:
- Base URL comes from `NEXT_PUBLIC_API_URL`.
- Automatically attaches `Authorization: Bearer <jwt>` and `credentials: "include"`.
- Automatically retries once on `401` after refreshing the in-memory JWT.
- Normalizes `{ success, message, data, pagination, errors }` responses into typed results or `ApiError` instances.

---

## Payment Integration (Stripe Checkout)

1. Submitting `OrderForm` sends `POST /api/orders/pre-order` with `batchId`, `quantityKg`, delivery info, and an `idempotencyKey`.
2. The Express backend calculates `subtotal` and `totalAmount` in BDT, creates a `pending` order, initiates a Stripe Checkout Session, and returns `checkoutUrl`.
3. The client redirects the buyer to Stripe-hosted Checkout.
4. On return to `/payment/success`, the client polls `GET /api/orders/my/:id` — order confirmation (`confirmed`/`paid`) and atomic stock deduction happen strictly on the backend via verified Stripe webhooks.

> **Known Limitation:** Payment integration currently operates in Stripe **test mode** (`charges_enabled: false`); live production payments require an activated Stripe merchant account in a supported country.
