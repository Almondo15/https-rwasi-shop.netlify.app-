# RWASI Shop — Full-Stack E-Commerce

A complete full-stack storefront with a PostgreSQL database, session-based
authentication, and a protected admin dashboard for managing products and
orders.

## Features

**Storefront**
- Product catalog with category filters and search
- Product detail pages, cart (persisted in `localStorage`), and checkout
- Free shipping over $100 (flat $5 otherwise) — totals are always
  recalculated server-side from the database
- Order history and order detail pages for signed-in customers

**Authentication**
- Email/password registration and login with bcrypt-hashed passwords
- Server-side sessions stored in Postgres, exposed as an `httpOnly`,
  `SameSite=Lax` cookie
- Role-based access control: `customer` vs `admin`

**Admin Dashboard** (protected — `/admin`)
- Overview: revenue, order counts, recent orders, low-stock alerts
- Product CRUD: create, edit, hide/feature, and delete products
- Order management: view every order, update status
  (`pending → paid → shipped → delivered` / `cancelled`,
  cancellations restock inventory)

**Database (PostgreSQL)**
- Tables: `users`, `sessions`, `products`, `orders`, `order_items`
- Versioned SQL migrations in `scripts/migrations/`
- Works with local PostgreSQL, any hosted Postgres, or **Supabase**

## Tech stack

- **Next.js 15** (App Router, React 19, TypeScript) — UI + API route handlers
- **PostgreSQL** via `pg` — local embedded server for dev, any Postgres in prod
- **Tailwind CSS** — styling
- **bcryptjs** — password hashing
- Custom session auth (no third-party auth dependency)

## Quick start (local)

```bash
npm install

# 1. Start the embedded PostgreSQL (listens on port 5433)
npm run db:start          # keep this running

# 2. In another terminal: create schema + seed demo data
npm run db:setup

# 3. Start the app
npm run dev               # http://localhost:3000
```

`.env.local` already points at the local database:

```
DATABASE_URL=postgresql://postgres:password@localhost:5433/rwasi_shop
SESSION_SECRET=local-dev-secret-...
```

### Seeded accounts

| Role     | Email               | Password     |
| -------- | ------------------- | ------------ |
| Admin    | `admin@rwasi.shop`  | `Admin123!`  |
| Customer | `customer@rwasi.shop` | `Customer123!` |

## Database & Supabase

The app only needs a `DATABASE_URL`. To use Supabase:

1. Create a Supabase project.
2. In the SQL editor, run the contents of `scripts/migrations/001_init.sql`
   (or point `DATABASE_URL` at the pooler and run `npm run db:migrate`).
3. Set env vars in your host (Netlify → Site settings → Environment):
   - `DATABASE_URL` = the Postgres connection string (use the **pooler** URL
     with port `6543` for serverless/edge deploys)
   - `SESSION_SECRET` = a long random string

The seed script is idempotent — run `npm run db:seed` any time to restore
demo products and accounts.

## Deploying to Netlify

The repo includes `netlify.toml` (Next.js runtime + `npm run build`).
Set `DATABASE_URL` and `SESSION_SECRET` in the Netlify environment, then
deploy. For a serverless-friendly setup, prefer the Supabase pooler URL.

## API overview

| Method | Route                          | Auth     | Purpose                       |
| ------ | ------------------------------ | -------- | ----------------------------- |
| POST   | `/api/auth/register`           | —        | Create account + sign in      |
| POST   | `/api/auth/login`              | —        | Sign in                       |
| POST   | `/api/auth/logout`             | —        | Sign out                      |
| GET    | `/api/auth/me`                 | —        | Current session user          |
| GET    | `/api/products`                | —        | List products (`?category`, `?q`, `?featured`) |
| GET    | `/api/products/:id`            | —        | Product detail                |
| GET    | `/api/orders`                  | session  | Own order history             |
| POST   | `/api/orders`                  | session  | Place order (server-priced, transactional stock check) |
| GET    | `/api/orders/:id`              | owner/admin | Order detail               |
| GET/POST | `/api/admin/products`        | admin    | List / create products        |
| PUT/DELETE | `/api/admin/products/:id`  | admin    | Update / delete product       |
| GET    | `/api/admin/orders`            | admin    | All orders with items         |
| PATCH  | `/api/admin/orders/:id`        | admin    | Update order status           |

## Project structure

```
app/                  Pages + API route handlers (App Router)
  api/                REST endpoints
  admin/              Protected dashboard (products, orders)
  products/           Catalog & detail pages
  cart/ checkout/     Cart & checkout flow
  orders/             Customer order history & detail
  login/ register/    Auth pages
components/           React components (cart, admin, forms…)
lib/                  db pool, auth/sessions, orders, validation
scripts/              Embedded Postgres, migrations, seed
public/images/        Product imagery
```

## Useful scripts

| Script            | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Next.js dev server on 0.0.0.0:3000        |
| `npm run build`   | Production build                          |
| `npm run db:start`| Start local embedded PostgreSQL (port 5433) |
| `npm run db:migrate` | Apply SQL migrations                  |
| `npm run db:seed` | Seed products & demo accounts             |
| `npm run db:setup`| Migrate + seed                            |
