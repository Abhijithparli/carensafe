# Care N Safe

Full-stack e-commerce application for Care N Safe.

- **Frontend:** React 19, Vite 8, Redux Toolkit, React Query, Tailwind CSS, PWA support
- **Backend:** Node.js, Express 5, PostgreSQL 17 (`pg`, SQL migrations)
- **Cache:** Redis 7 (OTPs, token blacklist, locks)
- **Integrations:** Cloudinary, SMTP email, Google OAuth, Razorpay, Mapbox

## Repository layout

```text
carensafe/
├── backend/
│   ├── src/
│   ├── migrations/      # PostgreSQL schema (applied on start)
│   ├── scripts/         # db-migrate, create-admin, migrate-from-mongo
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── .env.example         # Docker Compose: Postgres / Redis passwords
└── docker-compose.yml   # API + PostgreSQL + Redis
```

## Prerequisites

- **Docker Engine + Docker Compose** (runs PostgreSQL, Redis and, optionally, the API)
- **Node.js 24** for running the backend / frontend outside Docker (Node 22+ is required by an auth dependency)

```bash
docker --version && docker compose version && node --version
```

## Quick start (local)

```bash
# 1. Secrets for this machine (each password: openssl rand -hex 32; JWT secrets: openssl rand -hex 48)
cp .env.example .env                  # POSTGRES_PASSWORD, REDIS_PASSWORD (NODE_ENV=development locally)
cp backend/.env.example backend/.env  # same two passwords in DATABASE_URL / REDIS_PASSWORD, JWT secrets, Razorpay test keys

# 2. API + PostgreSQL + Redis (schema migrations run automatically)
docker compose up --build -d
curl http://localhost:3000/health     # {"status":"ok"}

# 3. An admin account (asks for the password; at least 12 characters)
docker compose exec backend node scripts/create-admin.js --email you@example.com --first-name You

# 4. Frontend
cd frontend
npm ci --legacy-peer-deps             # vite-plugin-pwa doesn't list Vite 8 as a peer yet
cp .env.example .env                  # VITE_API_BASE_URL=http://localhost:3000/api
npm run dev                           # http://localhost:5173
```

With `NODE_ENV=development` and no SMTP settings, verification codes are printed in `docker compose logs backend`.
Production refuses to start without SMTP.

## Security warning

Do **not** share real credentials from `.env` files. Rotate or replace database passwords, JWT secrets, Razorpay keys,
Cloudinary secrets, SMTP app passwords, Google OAuth secrets, Redis passwords, and Mapbox tokens before sharing a ZIP
or publishing code. All `.env` files are git-ignored; only the `.env.example` files are committed.

## 1. Backend setup

From the project root:

```bash
cd backend
npm ci
cp .env.example .env
```

On Windows PowerShell:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

Edit `backend/.env`:

| Variable | Required | Description |
|---|---:|---|
| `DATABASE_URL` | Yes* | `postgres://user:password@host:5432/db` (*or `PGHOST`/`PGPORT`/`PGUSER`/`PGPASSWORD`/`PGDATABASE`) |
| `DB_SSL` | No | `true` for managed databases that require TLS |
| `DB_MIGRATE_ON_START` | No | Apply pending migrations on start; default `true` |
| `TRUST_PROXY` | No | Proxies trusted for `X-Forwarded-For`: `false` (default), a hop count, or addresses. Never `true` |
| `GLOBAL_RATE_LIMIT` | No | Requests per IP per 15 minutes; default `600` |
| `REDIS_PASSWORD` | Yes with Compose | Redis password (overrides one inside `REDIS_URL`) |
| `JWT_ACCESS_SECRET` | Yes | Long random secret for access tokens |
| `JWT_REFRESH_SECRET` | Yes | Long random secret for refresh tokens |
| `RAZORPAY_KEY_ID` | Yes | Razorpay test or live key ID |
| `RAZORPAY_KEY_SECRET` | Yes | Razorpay test or live key secret |
| `PORT` | No | Backend port; default `3000` |
| `NODE_ENV` | No | `development` or `production` |
| `FRONTEND_URL` | No | Browser frontend URL; default `http://localhost:5173` |
| `REDIS_URL` | Recommended | Redis URL, for example `redis://127.0.0.1:6379` |
| `JWT_ACCESS_EXPIRES_IN` | No | Access-token lifetime; default `15m` |
| `JWT_REFRESH_EXPIRATION` | No | Refresh-token lifetime; default `7d` |
| `REFRESH_TOKEN_MAX_AGE` | No | Refresh-cookie lifetime in milliseconds; default `604800000` |
| `CLOUDINARY_CLOUD_NAME` | For uploads | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | For uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For uploads | Cloudinary API secret |
| `SMTP_HOST` | Production | SMTP host (production refuses to start without SMTP) |
| `SMTP_PORT` | For email | SMTP port; default `587` |
| `SMTP_USER` | For email | SMTP username |
| `SMTP_PASS` | For email | SMTP password or app password |
| `SMTP_FROM` | For email | Sender email address |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth web client ID |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth web client secret |
| `CONTACT_EMAIL_TO` | Optional | Inbox for contact messages; falls back to `SMTP_USER` |
| `RAZORPAY_WEBHOOK_SECRET` | Optional | Required for reliable/production webhook validation |
| `PAYMENT_EXPIRY_MINUTES` | No | Payment reservation timeout; default `15` |
| `REFUND_DESTINATION` | No | `wallet` or `source`; default `wallet` |
| `WALLET_TOPUP_MIN` | No | Minimum wallet top-up in rupees; default `100` |
| `WALLET_TOPUP_MAX` | No | Maximum wallet top-up in rupees; default `10000` |

Generate suitable secrets:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Run this command twice and use separate values for `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`.

### Run the backend on the host (optional)

Start only the databases with Compose, then run the API with nodemon:

```bash
docker compose up -d postgres redis
cd backend && npm run dev
```

`backend/.env` then points at `127.0.0.1` (`DATABASE_URL=postgres://carensafe:<password>@127.0.0.1:5432/carensafe`,
`REDIS_URL=redis://127.0.0.1:6379`, `REDIS_PASSWORD=<password>`). Use `npm run db:migrate` to apply migrations
without starting the server.

### Start the backend

Development with nodemon:

```bash
npm run dev
```

Normal start:

```bash
npm start
```

The API should be available at:

```text
http://localhost:3000
```

The backend exits immediately if PostgreSQL, required environment variables, or Redis cannot be initialized.

## 2. Frontend setup

Open a second terminal at the project root:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

On Windows PowerShell:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

The frontend should be available at:

```text
http://localhost:5173
```

For local development, set:

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api
VITE_GOOGLE_CLIENT_ID=your_google_web_client_id
VITE_MAPBOX_ACCESS_TOKEN=your_mapbox_public_token
```

The Google and Mapbox variables are optional. If omitted, their related features are disabled or use no token.

## Frontend commands

```bash
npm run dev       # Start Vite development server
npm run build     # Create production build in dist/
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint
```

## Backend commands

```bash
npm run dev       # Start with nodemon
npm start         # Start with Node.js
npm run build     # Copy runtime files into dist/
npm run check     # Syntax-check every backend file
npm run db:migrate                      # Apply pending migrations/*.sql
npm run create-admin -- --email x@y.z   # Create / promote an admin (password asked interactively)
npm run db:import-mongo -- --dry-run    # Import data from the old MongoDB (see below)
npm run reset-users                     # Show what a reset would delete (changes nothing)
npm run reset-users -- --yes            # Delete every non-admin account and its data (keeps admins, products, roles, tags)
```

## Docker setup

The root `docker-compose.yml` runs three services: `backend`, `postgres` (PostgreSQL 17, data in the `postgres-data`
volume) and `redis` (Redis 7 with a password, AOF persistence, admin commands disabled). Health checks gate start-up
order, and the backend applies database migrations on start.

```bash
docker compose up --build -d          # start
docker compose ps                     # status (all should be "healthy")
docker compose logs -f backend        # logs
docker compose exec postgres psql -U carensafe carensafe   # SQL shell
docker compose down                   # stop (data kept)
docker compose down --volumes         # stop and DELETE all database / Redis data
```

All ports are published on `127.0.0.1` only (API `3000`, PostgreSQL `5432`, Redis `6379`; change them with
`BACKEND_HOST_PORT`, `POSTGRES_HOST_PORT`, `REDIS_HOST_PORT` in `.env`). Docker's published ports bypass host
firewalls such as ufw, so don't bind them to `0.0.0.0`. Inside Compose the backend receives the database and Redis
settings from the stack, overriding the values in `backend/.env`.

The Compose file does not build or serve the React frontend. Run Vite separately, or deploy `frontend/dist/` to static
hosting.

## MLM network

Admins manage a member network from **Admin › Network** and **Admin › Roles & Tags**:

- **Roles** are ranked (1 = top). A member can only be placed under someone whose role ranks higher.
- **Tags** are free labels (region, team, …), several per member.
- **Members** are created by the admin with a login (email + temporary password), a role, a sponsor and tags. They can
  be moved (with their whole downline), re-ranked, re-tagged or removed (their direct members move up to their sponsor).
- Members log in on the storefront and see **Profile › My Network** (their sponsor, team size and downline tree).
  Network accounts can't purchase yet: cart, checkout and wallet top-ups answer 403.

**Referrals (affiliate links).** Mark one role as the referral role in **Roles & Tags** (gift icon), e.g. a
"Customer" role with the lowest rank. Members ranked above it get a personal link (`/r/<code>`) and code under
**Profile › My Network**. Customers who sign up through the link (email or Google) or enter the code are placed under
that member with the referral role, and stay normal customers who can shop. The link is remembered on the visitor's
device for 30 days.

**Level bonus.** In **Level Bonus**, set a ₹ amount per unit for each upline role on each product. When a referred
customer's order is confirmed, the nearest member of each role in their upline is credited (to their wallet) that amount
× quantity; a role nobody in the upline holds passes its amount up to the next role that is present (dynamic
compression), and whatever is left above the top member stays with the company. **Bonus Payouts** shows what each
member is owed; **Mark as paid** settles their full unpaid amount (pay them outside the app). Bonuses are not reversed if
an order is later cancelled or returned.

The tree is stored as a nested set in PostgreSQL (`backend/migrations/002_network.sql`), so whole-downline and upline
queries are single range scans; tree edits are serialized with a database lock.

## Migrating data from MongoDB

Existing MongoDB data can be copied into PostgreSQL with the original ids (so URLs, sessions and Razorpay refund notes
keep working). Back up both databases first.

```bash
cd backend
npm install --no-save mongodb@6
MONGO_URI="mongodb+srv://..." npm run db:import-mongo -- --dry-run   # counts only
MONGO_URI="mongodb+srv://..." npm run db:import-mongo                # import (one transaction)
```

It refuses to import into a database that already has users or orders (`--force` overrides). Rows that violate a
constraint (e.g. an invalid legacy phone number) are skipped and listed.

## Production notes

Before production:

1. Replace all test credentials and use production PostgreSQL and Redis instances (managed PostgreSQL: `DB_SSL=true`).
2. Set secure, unique JWT secrets.
3. Replace Razorpay test keys with live keys.
4. Configure `RAZORPAY_WEBHOOK_SECRET` and register the backend webhook URL.
5. Set `FRONTEND_URL` to the exact production frontend origin.
6. Set `VITE_API_BASE_URL` to the production API URL, including `/api`.
7. Configure HTTPS and correct cookie, CORS, and proxy settings (`TRUST_PROXY` = your reverse proxy).
8. Use a production process manager or container platform.
9. Restrict PostgreSQL, Redis, and provider credentials to the smallest required access; never expose ports 5432 / 6379 publicly.

Example Razorpay webhook route:

```text
https://your-api-domain.example/api/payments/razorpay/webhook
```

Build the frontend:

```bash
cd frontend
npm ci
npm run build
```

Deploy the generated `frontend/dist/` directory to a static host and configure SPA fallback so application routes serve `index.html`.

Build the backend runtime image:

```bash
docker compose build backend
```

## Troubleshooting

### Backend exits with “Missing required environment variable”

Confirm `backend/.env` exists and contains:

- `DATABASE_URL` (or the `PG*` variables)
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

Restart the backend after changing environment variables.

### PostgreSQL connection fails

- `docker compose ps`: is `postgres` healthy?
- Backend on the host: `DATABASE_URL` must use `127.0.0.1` and the password from the root `.env`.
- Backend in Docker: the stack sets `PGHOST=postgres` itself; don't point it at `localhost`.
- Password changed after the first start? The volume keeps the old one: `docker compose down --volumes` (deletes data)
  or `ALTER USER carensafe PASSWORD '...'` in `psql`.

### Redis connection fails

- Local: `REDIS_URL=redis://127.0.0.1:6379` plus `REDIS_PASSWORD` (from the root `.env`)
- Docker Compose: set automatically (`REDIS_HOST=redis`)
- `NOAUTH` / `WRONGPASS` errors: the password doesn't match the root `.env`

### CORS error in the browser

Set `FRONTEND_URL` in `backend/.env` to the exact frontend origin, including protocol and port.

Example:

```dotenv
FRONTEND_URL=http://localhost:5173
```

### Frontend cannot reach the backend

Restart Vite after editing `frontend/.env`, and use the API URL including `/api`:

```dotenv
VITE_API_BASE_URL=http://localhost:3000/api
```

### Google login is hidden

Set a valid `VITE_GOOGLE_CLIENT_ID` in `frontend/.env`, then restart Vite. The backend `GOOGLE_CLIENT_SECRET` must also be set for server-side Google authentication.

### Emails are not sent

Verify SMTP host, port, username, sender address, and app password. Gmail and many providers require an app password rather than the normal account password.

## Before sharing as a ZIP

Recommended exclusions:

```text
.git/
node_modules/
frontend/dist/
backend/dist/
backend/.env
frontend/.env
*.log
```

Include both `.env.example` files and all package-lock files. The recipient should copy the example files to `.env` and add their own credentials.
