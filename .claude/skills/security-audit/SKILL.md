---
name: security-audit
description: Security audit checklist for the CareNSafe stack (Express 5 + PostgreSQL + Redis API, React/Vite SPA, Razorpay payments, Docker Compose). Covers secrets, SQL injection, auth/session/JWT, OTP and rate limits, payments and idempotency, data exposure, headers/CORS/proxy trust, container and network exposure, frontend token handling, and dependency audits, with a verified-findings report format. Use when asked to audit, review security, harden, or check a change for vulnerabilities.
---

# Security audit — CareNSafe

Goal: find **real, reachable** issues, verify each one, and report them so they can be fixed. Read code before
claiming anything; never report a pattern match you haven't traced to an exploitable path. Don't exploit anything
outside the local stack, and don't touch real credentials (never print `.env` contents).

Scope it first: whole repo, or only the current diff (`git diff <default-branch>...HEAD`). For a diff, still check how
the changed code is reached (routes → middlewares → controller → service → repository).

## Checklist

### 1. Secrets and configuration
- `git ls-files | grep -E '\.env($|\.)' | grep -v example` must be empty; `git log -p -S 'rzp_live_'` etc. for leaks in history.
- `backend/src/config/envValidation.js`: production must refuse weak / equal JWT secrets and missing SMTP; new env vars
  validated here, not read from `process.env` elsewhere (`utils/email.js` is a known exception).
- `.env.example` files: placeholders only.

### 2. SQL injection and data access (`backend/src/repositories/**`, `backend/src/db/**`)
- Every value is a `$n` parameter. Flag any template literal that puts request-derived data into SQL text:
  `grep -rn '\${' backend/src/repositories` and confirm each interpolation is a fixed column/ORDER BY from a whitelist
  (`SORTS`, `COLUMNS`, `buildSet`) or a `$n` placeholder index.
- Search text uses `containsPattern` (escapes `%`, `_`, `\`), never raw `ILIKE '%' || input || '%'` with user wildcards.
- Ownership: customer queries are scoped by `user_id` (`findOwn`, `deleteOwn`); an id from another user must 404.
- Responses: admin user lists go through `toSafeUser` (no `password`, `google_id`, `tokens_valid_after`). Grep services
  and controllers for objects returned straight from `toUser`.

### 3. Authentication and sessions
- `middlewares/auth.middleware.js` / `adminAuth.middleware.js`: token blacklist check, DB status check, `tokensValidAfter`.
- Refresh rotation + reuse detection (`services/user/auth/auth.service.js` `refresh`), admin refresh in `admin.auth.service.js`.
- Logout revokes **both** tokens (customer and admin).
- Cookies: `httpOnly`, `sameSite: 'strict'`, `secure` in production, admin cookie path `/api/admin/auth`.
- Customer tokens never authorize admin routes and vice versa.

### 4. OTPs, brute force and abuse
- OTP checks go through `redisUtil.checkOtp` (atomic Lua: counting + single use). Any new OTP flow must too.
- Reset tokens are single use (`getAndDelete`).
- Rate limits (`middlewares/rateLimit.middleware.js`): login, OTP send (per IP+email, per IP, per recipient,
  service-wide), OTP verify, password checks, payments, contact, global `/api`. New public endpoints that send email,
  hash passwords or call Razorpay need a limiter.
- Proxy trust: `app.set('trust proxy', env.TRUST_PROXY)` must match the deployment; `TRUST_PROXY=true` is rejected.
  Test: with the API reached directly, a spoofed `X-Forwarded-For` must not change the rate-limit key.

### 5. Payments and money (`services/user/payment`, `services/user/order`, `services/user/wallet`; read `backend/docs/PAYMENTS.md`)
- Amounts come from the server (cart / DB), never the client. Paise are integers.
- Every money change runs in `withTransaction`, is idempotent (unique `idempotency_key`, `payment_refunds (payment_id, key)`,
  `processed_webhook_events`), and Razorpay is never called inside a transaction.
- Webhook: signature verified on the raw body before parsing; unknown events acknowledged, not trusted.
- Concurrency: stock decrements are conditional (`stock >= qty`); order updates use `updateIfUnchanged`.

### 6. HTTP surface
- `src/app.js`: security headers, `x-powered-by` off, JSON body limit, CORS list (no localhost origins in production,
  no `*` with credentials).
- Errors: controllers answer with `publicMessage(error)`; nothing returns raw driver / SQL / stack text.
- Uploads (`middlewares/upload.middleware.js`): type and size limits, admin-only product uploads.
- Input validation (Joi) on every route with params / body / query; ids `hex().length(24)`.

### 7. Containers and network (`docker-compose.yml`, `backend/Dockerfile`)
- Published ports bound to `127.0.0.1` (Docker bypasses ufw). Redis requires a password, dangerous commands renamed.
- Postgres uses scram-sha-256 and a non-default password; no DB/Redis port exposed publicly in production.
- Backend runs as `node`, read-only FS, `cap_drop: ALL`, `no-new-privileges`. No secrets baked into images
  (`backend/.dockerignore` excludes `.env*`).
- Verify live: `docker compose ps` (ports column), `ss -ltnp | grep -E ':(3000|5432|6379)'`.

### 8. Frontend (`frontend/src`)
- Access tokens are memory-only (`store/store.js` must not persist `token` or `adminSession.accessToken`).
  Check `localStorage` contents after login in the browser.
- `api/axios.js`: refresh results ignored after logout / account switch (`sessionChanged`).
- No `dangerouslySetInnerHTML` with API data; external links `rel="noopener noreferrer"`.
- Only public keys in `VITE_*` vars (they ship to the browser): Google client id, Mapbox `pk.` token.

### 9. Dependencies

```bash
(cd backend && npm audit --omit=dev)
(cd frontend && npm audit --omit=dev)
```

Report advisories with reachability (is the vulnerable function used?). Don't run `npm audit fix --force`.

## Verifying findings

For each candidate: trace the path from the HTTP route, then reproduce against the local stack when safe
(`docker compose up -d`, dev OTPs appear in `docker compose logs backend` when `NODE_ENV=development`; create an admin
with `docker compose exec backend node scripts/create-admin.js --email ...`). Mark a finding CONFIRMED only after
reproducing or tracing it end to end; otherwise PLAUSIBLE with what's missing. Drop anything you can't support.

## Report format

Lead with a one-paragraph summary (counts by priority, the single most important fix). Then one entry per finding,
highest risk first, in the style of `TODO.md`:

```markdown
- [ ] **<Imperative fix title>.**
  [path/to/file.js](path/to/file.js) <what is wrong and how it is reached>. <Impact: who can do what>.
  <Fix>. Verify that <observable check proving the fix>.
```

Priorities: **High** (remote, unauthenticated or money / account takeover), **Medium** (authenticated or needs
conditions), **Low** (defense in depth). End with "Not checked" listing anything out of scope or blocked (e.g. the
production firewall). If asked, append the findings to `TODO.md` under the matching priority heading.
