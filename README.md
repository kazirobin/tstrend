# TS Trend Collection

A full-stack womenswear store for **tstrendcollection.com**. The storefront and the backend both run in one Next.js app.

- **Frontend:** Next.js App Router, React, Tailwind CSS
- **Backend:** Next.js route handlers + server components
- **Database:** SQLite (`data/tstrend.db`) through `better-sqlite3`
- **Images:** local files in `public/images` (seed catalog), `public/uploads` (admin uploads), and `public/logo.webp` (brand logo)

## Features

- Home page, shop with category / sale filters and sorting, product pages, cart, checkout, order confirmation, order lookup, about, shipping and returns
- Guest checkout with server-side checks for price, stock, colour, and size
- Stock goes down when an order is placed. Stock goes back up when the order is cancelled in admin
- Order numbers like `TS-XXXXXXXXXX` let a customer find an order again
- Admin studio at `/admin`: dashboard, product manager (create, edit, delete, image upload), order manager (status changes)
- Admin login is protected by a password and an HMAC-signed HttpOnly cookie

## Payment note

No card payment gateway is connected. Checkout offers **cash on delivery** and **bank transfer** only. To take cards later, connect a payment provider (for example Stripe or PayPal) and add it to the checkout flow.

## Run it locally

1. Install dependencies (Node.js 20 or newer):

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set values:

   ```bash
   cp .env.example .env.local
   ```

   | Variable | What it does |
   | --- | --- |
   | `ADMIN_PASSWORD` | Password for `/admin/login` |
   | `SESSION_SECRET` | Long random string (32+ characters) that signs the admin cookie |
   | `DATABASE_PATH` | Optional. SQLite file path. Default: `./data/tstrend.db` |

3. Start the dev server:

   ```bash
   npm run dev
   ```

4. Open http://127.0.0.1:3000 in your browser. If port 3000 is busy, Next.js picks the next free port and prints it in the terminal.

The database file and 8 seed products are created on the first request. No migration step is needed.

### Admin

- URL: http://127.0.0.1:3000/admin/login
- Local dev password: `tstrend-admin` (set in `.env.local`). **Change it before you put the site online.**

### Contact details on the site

- Email: `hello@tstrendcollection.com` (shown in the footer and on the shipping and returns page). Create this mailbox at your domain host, or change the address in `components/site-footer.tsx` and `app/(site)/shipping-returns/page.tsx`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on `127.0.0.1` |
| `npm run build` | Make a production build |
| `npm run start` | Run the production build |
| `npm run typecheck` | Run the TypeScript checker |
| `npm run lint` | Run ESLint |

## API routes

| Method | Route | Who can use it |
| --- | --- | --- |
| `GET` | `/api/products` | Public. Query: `category`, `sale=1`, `featured=1`, `sort`, `limit`. Add `all=1` as admin to include hidden products |
| `POST` | `/api/products` | Admin |
| `GET` | `/api/products/[id]` | Public for active products, admin for hidden products |
| `PUT`, `DELETE` | `/api/products/[id]` | Admin |
| `GET` | `/api/orders` | Admin |
| `POST` | `/api/orders` | Public. Creates an order and lowers stock |
| `GET`, `PATCH` | `/api/orders/[id]` | Admin. `PATCH` changes status and adjusts stock for cancels and reopens |
| `POST` | `/api/admin/login`, `/api/admin/logout` | Public / admin |
| `POST` | `/api/admin/upload` | Admin. Multipart `file`, max 6 MB, JPG/PNG/WebP/AVIF/GIF |

## Put it online (later)

The site address is **https://tstrendcollection.com**. It is set in `app/layout.tsx` (`metadataBase`).

This app needs a server that keeps files on disk, because the SQLite database file and uploaded images live in the project folder.

- **VPS or any Node.js host (recommended for this setup):** run `npm install`, set the env vars, run `npm run build`, then run `npm run start` behind a reverse proxy (for example Nginx) with HTTPS. Point the domain `tstrendcollection.com` to the server, set `server_name tstrendcollection.com` in Nginx, and get an HTTPS certificate (for example with Certbot). Keep the `data/` folder and `public/uploads/` folder between releases. Back up `data/tstrend.db` often.
- **Serverless hosts (for example Vercel):** the local file system is temporary, so the SQLite file and uploads will not persist. Before you deploy there, move the data to a hosted database (for example Postgres) and the uploads to object storage (for example S3 or Cloudinary).

## Photo credits

See [CREDITS.md](./CREDITS.md).
