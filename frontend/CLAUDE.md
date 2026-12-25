# CLAUDE.md — Care N Safe

E-commerce app for an organic sanitary-pad brand: customer storefront + admin portal (users, products
with variants). Two independent apps:

```
carensafe/
├── backend/             Express 5 API, CommonJS, PostgreSQL (pg, raw SQL) + Redis (ioredis); Dockerfile
├── frontend/            React 19 + Vite SPA, ES modules, Tailwind v4, PWA (vite-plugin-pwa)
└── docker-compose.yml   backend + PostgreSQL + Redis containers (all ports bound to 127.0.0.1)
```

## Commands

| | Backend (`cd backend`) | Frontend (`cd frontend`) |
|---|---|---|
| Dev | `npm run dev` (nodemon server.js, port `PORT`, default 3000) | `npm run dev` (Vite, :5173) |
| Prod | `npm start` | `npm run build` → `dist/`, `npm run preview` |
| Lint | none | `npm run lint` (ESLint flat config) |
| Tests | none (`npm test` just fails) | none |
| Smoke check | `npm run check` (syntax-checks every file) | `npm run build` |
| DB | `npm run db:migrate` · `npm run create-admin -- --email you@example.com` · `npm run db:import-mongo` | |
| Docker | `docker compose up -d --build` from the repo root (see **Docker** below) | not containerised |

- Backend startup needs PostgreSQL **and** Redis reachable; `server.js` exits on either failure, and applies pending
  `backend/migrations/*.sql` on start (`DB_MIGRATE_ON_START`, default true).
- Backend env is validated in `src/config/envValidation.js` (required: `DATABASE_URL` or `PGHOST`/`PGUSER`/`PGPASSWORD`/`PGDATABASE`, `JWT_ACCESS_SECRET`,
  `JWT_REFRESH_SECRET`; optional: `PORT`, `NODE_ENV`, `FRONTEND_URL`, `REDIS_URL`, `JWT_*_EXPIRES_IN`,
  `REFRESH_TOKEN_MAX_AGE`, `CLOUDINARY_*`, `REDIS_PASSWORD`, `TRUST_PROXY`, `GLOBAL_RATE_LIMIT`, `DB_*`, `ALLOW_TEST_RESET`,
  `PAYOUT_DETAILS_KEY` (encrypts members' bank account numbers; see Member bank details), `COD_ENABLED` (default false: checkout hides Cash on Delivery and `createCheckoutOrder` refuses it with 400; existing COD orders are unaffected)).
  Production refuses to start without SMTP, or with JWT secrets that are equal or shorter than 32 characters. Razorpay: `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` (required),
  `RAZORPAY_WEBHOOK_SECRET`, `PAYMENT_EXPIRY_MINUTES`, `REFUND_DESTINATION`, `WALLET_TOPUP_MIN/MAX` (see `backend/docs/PAYMENTS.md`).
  Optional `CONTACT_EMAIL_TO`: inbox for Contact page messages (defaults to `SMTP_USER`). `utils/email.js` reads `SMTP_*`/`EMAIL_FROM` directly; without
  `SMTP_USER` the OTP is only logged to the console (`[Mock Email]`), in development only.
- Frontend needs `VITE_API_BASE_URL` pointing at the API **including `/api`** (API_ROUTES start at `/user/...`).
  Optional: `VITE_GOOGLE_CLIENT_ID` (Google button), `VITE_MAPBOX_ACCESS_TOKEN` (public `pk.` token, address map).
- Always import env via `require('../config/envValidation')`, not `process.env`.

---

## Backend

### Request flow

```
app.js mount → routes → middlewares → controller → service → repository → PostgreSQL
                (validation/upload/auth)   (req/res)   (logic)    (parameterized SQL via src/db)
```

Mounted in `src/app.js`: `/api/user/auth`, `/api/user/products`, `/api/user/wishlist`, `/api/user/cart`,
`/api/user/profile` (the `user/user` route/controller/service files), `/api/user/addresses`, `/api/user/orders`, `/api/user/wallet`,
`/api/user/payments`, `/api/payments/razorpay/webhook` (raw body, mounted before `express.json`),
`/api/user/contact` (public Contact form: saved to `contactmessages`, emailed to `CONTACT_EMAIL_TO` or `SMTP_USER`, rate-limited),
`/api/admin/auth`, `/api/admin/users`, `/api/admin/products`, `/api/admin/orders`,
`/api/admin/reports` (dashboard, sales report + PDF export data; sales = delivered / partially returned orders, IST dates),
`/api/admin/system/reset` (Test reset: GET status + counts, POST `{ confirmation: 'RESET' }`; only with `ALLOW_TEST_RESET=true`,
which is refused at startup with `NODE_ENV=production`; SQL in `repositories/system/testReset.repository.js`, shared with
`scripts/reset-users.js`; admin page `pages/Admin/System/AdminTestResetPage.jsx`, sidebar entry hidden while off).
`globalErrorHandler` is registered last.

> The `user/user` feature files (`user.routes.js`, `user.controller.js`, `user.service.js`) are the profile API
> (mounted at `/api/user/profile`). The reference flow is **user auth**: `routes/user/auth/auth.routes.js` →
> `controllers/user/auth/auth.controller.js` → `services/user/auth/auth.service.js` →
> `repositories/user/user.repository.js` → the `users` table (`backend/migrations/`). For admin CRUD with
> pagination copy `admin.user.*`.

### Layer rules

**Routes**: wiring only: path, middlewares, then an arrow wrapper to the controller instance:
```js
router.post('/login', validateLogin, (req, res) => authController.login(req, res));
router.put('/:id/variants/:variantId', upload.any(), (req, res) => adminProductController.updateVariant(req, res));
```
No logic, no DB, no response building.

**Controllers**: `class XController { async method(req, res) { try {...} catch {...} } }`, exported as
`module.exports = new XController()`.
- MAY: read `req.body/params/query/file(s)/cookies`, pick only the needed fields, parse pagination
  (`parseInt(req.query.page) || 1`, `limit || 10`, `search || ''`), set/clear cookies, call service(s), build the JSON response.
- MAY NOT: import models or repositories, contain business rules or DB queries.
  (`admin.product.controller.createProduct` has inline variant validation; that's legacy, don't copy it.)

**Services**: `class XService`, singleton export. All business rules live here.
- MAY: call repositories and `utils/*` (password, jwt, otp, redis, email), throw HTTP errors, normalize input
  (e.g. `email.trim().toLowerCase()`), strip sensitive fields (`delete userResponse.password`).
- MAY NOT: touch `req`/`res`, write SQL or import `src/db` directly (transactions go through `utils/transaction.js`).

**Repositories**: `class XRepository`, singleton export, one per aggregate. The only place SQL lives.
- `const { query, withTransaction } = require('../../db')`; every method that may run inside a transaction takes a
  trailing `session` (the transaction's client) and passes it to `query(sql, params, session)`.
- **Parameters only** (`$1, $2`): never interpolate request values into SQL. Dynamic column lists come from a fixed
  `{ field: column }` map (`buildSet` in `db/helpers.js`); search text goes through `containsPattern` (literal ILIKE).
- Map rows to the API's camelCase shape with `_id` (`toUser`, `toOrder`, ...); ids are 24-hex strings
  (`gen_object_id()`, ObjectId format, so the Joi `hex().length(24)` validation and old data still fit).
- Paginated lists return `{ data, total, page, limit, totalPages }` (`paginated()` in `db/helpers.js`).
- Duplicate keys: services check `isUniqueViolation(error, '<constraint or index name>')` from `src/db`.
- Optimistic concurrency: orders are saved with `orderRepository.updateIfUnchanged(id, updatedAt, changes)`;
  `updated_at` is ms-precision and strictly increasing (trigger), so a stale read returns `null` (→ 409).
- MAY NOT: throw HTTP errors (except invariants), contain business rules, read `req`.

**Schema**: `backend/migrations/NNN_name.sql`, applied in order and recorded in `schema_migrations`. Never edit an
applied migration; add a new file. Tables are snake_case plural with `created_at` / `updated_at` (+ `set_updated_at`
trigger); money is `numeric(12,2)` rupees for prices, `bigint` paise for wallet / payments.

**Transactions**: `withTransaction(async (session) => ...)` runs REPEATABLE READ and retries the whole callback on
serialization failures / deadlocks, so the callback must be re-runnable and must never call Razorpay.

### File naming and folders

| Layer | User side | Admin side |
|---|---|---|
| Route | `routes/user/<feature>/<feature>.routes.js` | `routes/admin/admin.<feature>.routes.js` (flat, no subfolder) |
| Controller | `controllers/user/<feature>/<feature>.controller.js` | `controllers/admin/<feature>/admin.<feature>.controller.js` |
| Service | `services/user/<feature>/<feature>.service.js` | `services/admin/<feature>/admin.<feature>.service.js` |
| Repository | `repositories/user/<entity>.repository.js` (shared by admin services) | `repositories/admin/` exists but is empty; don't create admin duplicates |
| Mount | `app.use('/api/user/<feature>', ...)` | `app.use('/api/admin/<feature>', ...)` |

Class names: `AuthController`, `AdminUserService`, `ProductRepository`. Instances: `authController`, `adminUserService`.

### Response shapes (always)

```js
// success
res.status(200|201).json({ success: true, message: 'Users retrieved successfully', data });
// paginated list
res.status(200).json({ success: true, message, data: result.data,
  pagination: { total, page, limit, totalPages } });
// error
res.status(statusCode).json({ success: false, message });
```
201 for creates. Never send `password` or `refreshToken` in a body. Login returns
`data: { user: { id, firstName, lastName, email, avatarUrl, isAdmin }, accessToken }` plus an httpOnly
`refreshToken` cookie (`sameSite: 'strict'`, `secure` in production, `maxAge: env.REFRESH_TOKEN_MAX_AGE`).

### Errors

Services throw; controllers catch and respond:
```js
// service
const error = new Error('User with this email already exists.');
error.statusCode = 409;
throw error;

// controller catch block (identical in every controller)
} catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({ success: false, message: error.message || 'Internal Server Error' });
}
```
`middlewares/error.middleware.js` (`globalErrorHandler`) is only a safety net: it handles `multer.MulterError`
(400 `Upload Error: ...`, raised by `upload.*` before the controller runs) and anything uncaught (Express 5
forwards rejected promises). Same JSON shape. Keep the controller try/catch pattern for new code.
Errors meant for the user that aren't the client's fault use 502/503 (e.g. "Couldn't place your order. Please try
again." is 503), so a future "hide 500 messages in production" layer won't swallow them.

### Auth

- `utils/jwt.js` signs `{ userId }` (there are no roles; admins are `isAdmin: true`). Access token 15m, refresh 7d. Refresh rotation and logout
  blacklist the old token in Redis (`blacklist:<token>`); logout also blacklists the access token (checked in `authMiddleware`).
  Replaying a rotated refresh token (outside a 10s two-tab grace) or resetting the password sets the user's
  `tokensValidAfter`: every customer token issued before it is rejected (all devices logged out).
- Auth endpoints are rate-limited (`middlewares/rateLimit.middleware.js`): `authRateLimiter` (login, Google, admin login:
  10 failures / 15 min / IP), `otpSendRateLimiter` / `otpVerifyRateLimiter` (per IP + email), `passwordCheckRateLimiter`
  (email change, which also needs the current password). Behind a proxy in production set `app.set('trust proxy', 1)`.
- Login checks the password before saying an account is admin / blocked.
- `middlewares/auth.middleware.js` (default export) expects `Authorization: Bearer <token>`, verifies it and sets
  **`req.user = { userId }`**. 401 `{ success:false, message }` otherwise. On every request it also calls
  `authService.verifyActiveUser`: deleted user → 401 "User no longer exists.", blocked → 403 "Your account is blocked."
  (same text as login/refresh and `USER_ERRORS.USER_BLOCKED`), admin account → 403 "Your session has ended. Please log in again."
  (admin tokens only work on `/api/admin/*`; customer refresh refuses admins too). The customer login never reveals
  that an account is an admin: password login answers 401 "Invalid email or password", Google 401 "Unable to sign in
  with this Google account.". Used by every
  customer route that needs a login. Protect new user routes with it: `router.get('/', authMiddleware, (req, res) => ...)` and read `req.user.userId`.
- **Admin session** (separate from customers): `POST /api/admin/auth/login` returns `{ user, accessToken }` and sets an
  httpOnly `adminRefreshToken` cookie scoped to `path: /api/admin/auth`; `/refresh` rotates it (old token blacklisted),
  `/logout` revokes it. `middlewares/adminAuth.middleware.js` guards every other `/api/admin/*` route (`router.use` at the
  top of each admin route file, so it runs before uploads/validation) and reads `isAdmin`/`isBlocked` from the DB on every
  request (401 / 403 "Admin access required."). Frontend: `adminSession` Redux slice, `routes/AdminRoute.jsx` guard,
  `api/axios.js` sends the admin token for `/admin/...` URLs and refreshes via the admin endpoint (one shared refresh per
  session). Refresh tokens carry a random `jti` so two issued in the same second differ.
- **View as customer** (admin impersonation, view only): `POST /api/admin/users/:userId/impersonate` returns the
  customer + a 30-minute access token carrying `imp: <adminId>` (`jwtUtil.generateImpersonationToken`, no refresh token).
  `auth.middleware.js` re-checks that admin (`adminAuthService.verifyAdmin`) on every request and answers 403
  "View only: changes are not allowed while viewing as a customer." to anything but GET/HEAD/OPTIONS. Admin and blocked
  accounts can't be viewed. Every start is recorded in the audit log (`user.impersonate`;
  `GET /api/admin/users/:userId/impersonations` = latest 5). Frontend: `components/Admin/Users/ViewAsCustomerButton.jsx`
  (Users table + Network member panel), `hooks/Admin/ImpersonationHooks.js`, `token.impersonation` (memory only; the
  `auth.user` gets `impersonated: true` and is never persisted, see `store.js`), `components/common/ImpersonationBanner.jsx`.
  Exit / expiry / reload / admin logout end it (Exit revokes the token through the customer logout endpoint); in
  `api/axios.js` a 401 during it goes back to the admin page instead of refreshing. New customer write endpoints are
  view-only automatically as long as they use `authMiddleware`.
- **Admin edits users**: `PATCH /api/admin/users/:userId` (firstName / lastName / phone / email; email stays unique, no
  OTP) and `PUT /api/admin/users/:userId/password` (signup's password rule; sets `tokensValidAfter`, so the user is logged
  out everywhere). Admin accounts can't be edited (403). UI: `components/Admin/Users/EditUserModal.jsx` (Users table
  "Edit", Network member panel › Manage › Account).
- **Admin audit log** (migration 007 `admin_audit_log`, append-only, replaced 006's `admin_impersonations`):
  `middlewares/adminAudit.middleware.js` is mounted once on `/api/admin` (app.js) and, when a response finishes, records
  the matched route if it is listed in `config/audit.js` (`"<METHOD> <baseUrl><route.path>"` → action key + label +
  target). Successful writes, exports, logins / logouts, and failed admin logins (`FAILED_ACTIONS`). **Every new admin
  endpoint that changes data (or exports) must be added to `config/audit.js`.** Controllers enrich entries through
  `res.locals.audit = { targetId, targetLabel, details }` (e.g. `details.changes = { field: { from, to } }`) and
  `res.locals.auditActorId` where adminAuth doesn't run. Request bodies are stored redacted (`SECRET_FIELD`: passwords,
  tokens, OTPs, confirmations) and capped at 4,000 characters. Read-only API: `GET /api/admin/audit` (filters: search,
  action, adminId, targetType, targetId, from / to IST days) and `/audit/options`. Page: Admin › Audit log
  (`pages/Admin/Audit/AdminAuditLogPage.jsx`).
- Signup is a two-step OTP flow. Pending signup data lives in Redis `signup:<email>` (300s; wrong attempts are counted
  inside it, max 3, without extending the window) and resends wait 30s (`signup_resend_cooldown:<email>`). The user is
  created only in `verifyOtp`.

### Validation (Joi)

`middlewares/auth.validation.js` defines Joi schemas + a middleware per schema:
```js
const validateLogin = (req, res, next) => {
    const { error } = loginSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });
    next();
};
```
Placed in the route before the controller. Note: the validated value isn't written back to `req.body`, so
Joi `.trim()` has no effect and services must still normalize. For a new feature create
`middlewares/<feature>.validation.js` with the same shape. Keep the frontend zod schema's rules identical.

### Uploads

`middlewares/upload.middleware.js` = Multer + `multer-storage-cloudinary` (folder `carensafe/products`,
jpg/jpeg/png/webp, 5 MB). `upload.any()` → filter `req.files` by `fieldname` (products use `images_<variantIndex>`;
option products also send `images_shared`, used by combinations without their own photos).
`multer-storage-cloudinary` v2 puts Cloudinary's raw result on the file (`secure_url`, `public_id`; there is no
`file.path` / `file.filename`): always store images via `cloudinaryUtil.uploadedImage(file)` → `{ url, publicId }`.

### Checklist: adding a backend feature (e.g. cart)

1. Schema: a new `backend/migrations/NNN_<feature>.sql` (tables, constraints, indexes). Check existing tables first.
2. Repository: `src/repositories/user/cart.repository.js`, thin queries, singleton export.
3. Service: `src/services/user/cart/cart.service.js`, business rules, throws `Error` with `statusCode`.
4. Validation: `src/middlewares/cart.validation.js`, Joi schema + `validateX` middleware (400 shape above).
5. Controller: `src/controllers/user/cart/cart.controller.js`, try/catch, standard response shape.
6. Routes: `src/routes/user/cart/cart.routes.js`, `authMiddleware` + validation + arrow wrapper.
7. Mount in `src/app.js`: `app.use('/api/user/cart', cartRoutes)` next to the other `require`s.
8. Admin counterpart? Use `admin.cart.*` names in `routes/admin/`, `controllers/admin/cart/`, `services/admin/cart/`,
   reuse the same repository, mount at `/api/admin/cart`.
9. Run `npm run check`, then hit the endpoint with the dev server running.

---

## Docker

- `docker-compose.yml` (repo root): `backend` (built from `./backend`), `postgres` (`postgres:17-alpine`, volume
  `postgres-data`, scram-sha-256) and `redis` (`redis:7.4-alpine`, password from `REDIS_PASSWORD`, AOF on, admin
  commands such as FLUSHALL / CONFIG disabled). All three have health checks; the backend waits for the other two.
- Every port is published on **127.0.0.1 only** (Docker's published ports bypass ufw). Never change them to 0.0.0.0.
- Secrets: root `.env` (from `.env.example`: `POSTGRES_PASSWORD`, `REDIS_PASSWORD`, host ports, `NODE_ENV`) feeds
  Compose; `backend/.env` holds app secrets. Inside Compose the backend gets `PG*` / `REDIS_*` from the stack,
  overriding `backend/.env`.
- Backend container: read-only filesystem, all capabilities dropped, `no-new-privileges`, `/health` checks Postgres and
  Redis. `server.js` handles SIGTERM (closes the HTTP server, pool and Redis).
- Commands (repo root): `docker compose up -d --build` · `docker compose logs -f backend` · `docker compose ps` ·
  `docker compose exec backend node scripts/create-admin.js --email ...` · `docker compose down` (add `-v` to wipe data).
- Running the API on the host instead: `docker compose up -d postgres redis`, then `cd backend && npm run dev`
  (`backend/.env` points at 127.0.0.1).
- Production: HTTPS reverse proxy in front, `TRUST_PROXY` set to that proxy (hop count or addresses, never `true`),
  exact `FRONTEND_URL`, public HTTPS URL for the Razorpay webhook. Several backend containers can share the database and
  Redis (payment jobs take a Redis lock); rate-limit counters are per process.

---

## Frontend

### Structure and data flow

```
routes/ (UserRoutes | AdminRoutes) → pages/<Feature>/XPage.jsx → components/<Feature>/X.jsx
  → hooks/<Feature>/<Feature>Hooks.js (TanStack Query) → services/<Feature>/<feature>Service.js
  → api/axios.js (AxiosInstance) → backend
```

- `main.jsx`: Redux `Provider` → `PersistGate` → `SessionRestore` → `QueryClientProvider` → `BrowserRouter` → `App`.
  `routes/SessionRestore.jsx` restores remembered sessions from the HttpOnly refresh cookies before any route renders.
- `App.jsx`: global `<Toaster>` (react-hot-toast, already styled) + `/*` → `routes/user/UserRoutes.jsx`,
  `/admin/*` → `routes/admin/AdminRoutes.jsx` (relative child paths inside `AdminDashboardLayout`).
- `routes/PublicRoute.jsx` / `ProtectedRoute.jsx`: wrap groups of user routes; both only check `state.token.accessToken`.
- `api/axios.js`: `AxiosInstance` with `baseURL = VITE_API_BASE_URL`, `withCredentials`, attaches the Bearer
  token from Redux. On 401 (except login/signup/otp) it calls `/user/auth/refresh` once and retries.
  Always use `AxiosInstance`, never bare `axios`.

**Service** (plain async fn, returns `response.data`, i.e. the `{ success, message, data }` envelope):
```js
export const loginUser = async (data) => {
    const response = await AxiosInstance.post(API_ROUTES.AUTH.LOGIN, data);
    return response.data;
};
```
**Hook** (one hook per endpoint):
```js
export const useBlockUser = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: blockUser,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin_users"] }),
    });
};
export const useGetAllUsers = (page, limit, search) =>
    useQuery({ queryKey: ["admin_users", page, limit, search], queryFn: () => getAllUsers(page, limit, search) });
```
Query keys are snake_case strings + params (`["admin_products", page, limit, search]`). Mutations invalidate the
key prefix. For paginated lists use `placeholderData: keepPreviousData` (v5). The existing
`keepPreviousData: true` is a v4 option and is ignored.

### React Query vs Redux

- **TanStack Query**: all server data and every API call (lists, details, mutations). Components never call
  services directly or store fetched data in `useState`.
- **Redux** (key `root`): `auth` (`setAuthUser`, `clearAuth`), `token` (`setAccessToken`, `clearAccessToken`) and
  `adminSession`. **Access tokens are memory-only**: only `auth` and `adminSession.user` are persisted to localStorage
  (`store.js` strips tokens). Never persist a token. Refreshes that complete after a logout / account switch are
  discarded (`api/axios.js`). After login:
  `dispatch(setAccessToken(res.data.accessToken)); dispatch(setAuthUser(res.data.user));`
  Don't add slices for server data.
- Local UI state (modal open, tab, search input) → `useState`. Debounce search 400ms and reset page to 1
  (see `AdminUsersPage.jsx`).

### Forms (react-hook-form + zod)

Pattern from `components/Auth/LoginForm.jsx`:
- zod schema at top of the component file, `useForm({ resolver: zodResolver(schema), mode: "onTouched" })`.
- Inputs use `{...register("field")}`, errors shown under each field via `errors.field?.message`.
- Submit calls `mutate(data, { onSuccess, onError })`. Show the API error from
  `error?.response?.data?.message`. Disable the submit button and show a spinner while `isPending`.
- Mirror the backend Joi rules exactly (password: min 8, upper, lower, digit, special char).
- The admin product forms (`pages/Admin/Products/`, `components/Admin/Products/`) use hand-rolled `useState`; other new forms use RHF + zod.
- File uploads: build `FormData` and let the service send it (see `createProduct`, `updateVariant`).

### Constants

- `constants/apiRoutes.js` → `API_ROUTES.<GROUP>.<ACTION>`; static strings or functions for params:
  `UPDATE_VARIANT: (id, variantId) => \`/admin/products/${id}/variants/${variantId}\``. No URL literals in services.
- `constants/frontendRoutes.js` → `FRONTEND_ROUTES.<NAME>` for page paths. Use it in `<Route>`, `navigate()`, `<Link>`.
- `constants/errorMessages.js` → backend message strings the UI matches on (must equal the backend text exactly).
- Page titles: every page calls `usePageTitle("Shop")` (`hooks/common/usePageTitle.js` → "CareNsafe | Shop"; admin pages
  "CareNsafe | Admin · Orders"). New pages must call it too.
- PWA (`vite-plugin-pwa` in `vite.config.js`, production builds only): manifest + Workbox service worker,
  `registerType: "prompt"` with `components/common/PwaUpdatePrompt.jsx` ("New version available"). Only the app shell,
  Cloudinary images, Google Fonts and same-origin images are cached; never API responses. Icons in `public/icons/`.

### Checklist: adding a frontend feature (e.g. Cart)

1. `constants/apiRoutes.js`: add `CART: { GET: "/user/cart", ADD: "/user/cart", REMOVE: (id) => ... }`.
2. `constants/frontendRoutes.js`: add `CART: "/cart"` (admin pages: `ADMIN_X: "/admin/x"`).
3. `services/Cart/cartService.js`: async fns returning `response.data`.
4. `hooks/Cart/CartHooks.js`: `useGetCart` (useQuery), `useAddToCart` (useMutation + invalidate `["cart"]`).
5. `components/Cart/*.jsx`: presentational pieces + forms (RHF + zod). Shared bits go in `components/common/`.
6. `pages/Cart/CartPage.jsx`: composes components and wires hooks, handles loading/empty/error.
7. Register in `routes/user/UserRoutes.jsx` (inside `ProtectedRoute` if auth needed) or `routes/admin/AdminRoutes.jsx`
   (relative path inside the layout route) using `React.lazy` + `Suspense`. Add admin nav entries to `AdminSidebar.jsx` `NAV_ITEMS`.
8. Run `npm run lint` (no new errors in touched files) and `npm run build`.

Folders are PascalCase per feature (`Auth/`, `Admin/`, `Cart/`). Admin features go under `Admin/<Feature>/` in
`pages/` and `components/`. New admin services/hooks go in `services/Admin/<feature>Service.js` and
`hooks/Admin/<Feature>Hooks.js`, not appended to the flat `services/AdminService.js`.

### UI standards for new pages

- **Tailwind utility classes only**, no new CSS files and no inline `style` (except existing gradients).
  Never build class names dynamically (`bg-${color}-50` isn't generated); map to full class strings.
  `tailwind.config.js` is **not** read by Tailwind v4, so don't add theme tokens there.
- **Customer theme** (light only): the section layouts of the reference site (carensafe.com) with our own colours, wording and
  pictures: cream / white / blush / lavender bands, plum-800 dark sections, small-caps line + number above headings, gradient
  accent words, thin rules, header: full-width white bar at the top of the page, floating glass bar once it sticks. Below `xl` the links are
  app-style tabs at the bottom (`HeaderParts/TabBar.jsx` + `MenuSheet.jsx`, none at checkout); anything fixed to the bottom sits above `var(--tab-bar)`. Colours, fonts, radii and shadows are `@theme` tokens in `index.css` (`cream`,
  `plum-*`, `ink*`, `brand-*`, `iris-*`, `blush`, `lavender`, `line`, `tint-280/320/350` = pack colours); use the tokens, not hex values.
  Fonts: Bricolage Grotesque (`font-display`, weight 500), Manrope (text), Inter in the admin. Utilities: `display-lg/md`,
  `eyebrow`, `text-gradient` / `text-gradient-light` (dark), `py-section`, `bg-brand-gradient(-soft)`, `bg-wellness`,
  `bg-plum-gradient`, `surface` + `surface-lift` (white cards), `glass*`.
  - Page shell: `components/Layout/StorePage.jsx` (header, `LazyMotion`, `<main id="main">`, footer, scroll to top / `#hash`).
    Openings: `common/StoryHero.jsx` (title + portrait) or `Layout/PageHero.jsx` (soft band with breadcrumb). Headings:
    `common/SectionHead.jsx` (`number`, `eyebrow`, `title`, `accent`, `lead`, `tone="dark"`, `stacked`); photos: `common/Portrait.jsx`.
  - `constants/customerTheme.js`: `CONTAINER` (1280px, most sections), `SHELL` (1600px: header, openings, shop), `CARD_SURFACE`,
    buttons as variant + size (`BTN_PLUM` / `BTN_GRADIENT` / `BTN_WHITE` / `BTN_OUTLINE` / `BTN_GHOST_LIGHT` + `BTN_LG` / `BTN_MD`),
    `INPUT_BASE`, `FIELD_LABEL`, `FOCUS_RING`.
  - Pictures: `public/brand/people` (cut-outs), `photos`, `products`, `shop/pack-*`, `art/pad.webp`. Never use pictures or texts of
    the reference site. `utils/picture.js` `isCutout(src)` decides between standing on a soft ground and filling a frame.
  - The Christmas extras only show with `VITE_SEASONAL_THEME=christmas`.
- **Editable website content** (migration 014 `site_content`): every storefront text and picture has its default in `src/content/*.js`
  (one file per page: `{ id, sections: { hero: { label, value } } }`); the admin saves overrides under `<page>.<section>`
  and `useContent(PAGE, "section")` / `usePageContent(PAGE)` merge them over the defaults. New storefront text goes in `src/content`,
  never in the component. Lists may be emptied and sections with a `visible` switch hidden: components must cope with both. Public
  `GET /api/user/store/content`; admin routes under `/api/admin/content`. Links are checked server-side (no `javascript:`). Form labels
  in checkout and account pages are still in code.
- **Website editor** (`/admin/content`, `pages/Admin/Content/AdminContentPage.jsx`, full screen, outside `AdminDashboardLayout`): shows the real
  site in an iframe named `EDITOR_FRAME`; only there `IS_EDITING` (`utils/siteEditor.js`) is true, `useContent` ends every text in an
  invisible marker and every picture address in `#cms=<id>`, and `components/SiteEditor/EditorOverlay.jsx` turns clicks into edits. Render content
  texts as plain text nodes (don't trim, compare or cut them) or they can't be edited in place. Both sides talk with `postMessage` (same
  origin); drafts, undo and publishing live in the admin page (`hooks/Admin/SiteEditorHooks.js`, `utils/contentEdit.js`). The framed site is
  always a guest and never touches the stored sessions. New pages / sections must be added to `content/editorPages.js`; form labels are in
  `utils/contentForm.js`. Production needs `X-Frame-Options: SAMEORIGIN` and `frame-ancestors 'self'` (`deploy/nginx/`).
- **Admin theme** (rendered inside `AdminDashboardLayout`): use `PageHeader`, `FormSection`, `Field`, `FieldError`, `StatusPill` from
  `components/Admin/adminUi.jsx` and the input/button classes in `components/Admin/Orders/adminOrderStyles.js`; menu entries live in
  `components/Layout/Admin/adminNav.js`. Wrapper `p-6 max-w-7xl mx-auto`, slate text,
  `indigo-600` primary buttons (`rounded-xl font-bold`), cards `bg-white rounded-2xl border border-slate-100 shadow-sm`,
  tables in `overflow-x-auto` with `bg-slate-50/80` uppercase `text-[12px]` headers, status pills
  emerald (active) / rose (blocked/inactive), `components/common/Pagination.jsx` for lists.
- **Mobile-first**: base classes for phones, then `sm:`/`md:`/`lg:`. Grids collapse to `grid-cols-1`, no fixed
  widths without a responsive fallback (`w-full sm:w-[320px]`), tables scroll horizontally.
- **Lazy-load** every new page route: `const CartPage = lazy(() => import("../../pages/Cart/CartPage"));` inside
  `<Suspense fallback={<spinner/>}>`.
- **Every data view has 3 states**: loading (`Loader2` from lucide with `animate-spin`, or skeleton), empty
  (icon + title + hint, see `AdminProductsPage`), error (rose message + retry where sensible).
- **Feedback via toast**: `toast.success/error` from `react-hot-toast` inside mutation `onSuccess/onError`.
  Never call `toast` in the render body. Inline rose banners are fine for form-level API errors.
- **Icons**: `lucide-react` only.
- **Motion**: `framer-motion` via `LazyMotion` + `domAnimation` + `m.*` components (see `Header.jsx`, `HomePage.jsx`,
  `components/Home/Reveal.jsx`) for subtle enter animations only: opacity + 8–16px y, 0.2–0.3s. Use it for page
  sections and modals, not on every list row.

---

## Rules for Claude

- Follow the existing patterns above. Read the nearest sibling file before writing a new one and match its style.
- Make the smallest change that solves the task. Don't refactor, rename or reformat unrelated code, and don't fix
  Known issues unless asked (mention them if relevant).
- **No new npm packages** (either app) without asking first. Everything listed in package.json is available.
- Before any change touching more than ~2 files, or both apps, write a short plan (files + what changes) and get confirmation.
- After changes: frontend `npm run lint` + `npm run build`; backend `node -e "require('./src/app')"`.
  Lint has a pre-existing baseline of 7 errors / 1 warning, so don't add new ones and report the before/after.
- Backend stays CommonJS (`require`/`module.exports`), frontend stays ESM `.jsx`/`.js`. No TypeScript files.
- Never read, edit, print or commit `.env` files or secrets; never hardcode credentials or URLs that belong in env.
  Add new env vars to `envValidation.js` and tell the user which to set.
- When adding an endpoint, update both sides consistently: route, `API_ROUTES`, service, hook, and matching validation.
- Don't commit or push unless asked.

---

## Known issues (as of 2026-11-30)

**Security** (open)
- `npm audit`: `cloudinary` <2.7.0 (high, argument injection via `&` in parameters). Not reachable here (upload params
  are fixed server-side, deleted ids come from the DB); the fix is a breaking v2 upgrade that conflicts with
  `multer-storage-cloudinary`.
- Rate-limit counters are in memory (per process); move them to Redis before running several API instances.
- Product images upload to `carensafe/products` (avatars use their own `avatarUpload` → `carensafe/avatars`).
- Fixed in the PostgreSQL migration: proxy trust (`TRUST_PROXY`), production CORS, 500 messages (`utils/publicError.js`),
  security headers, global rate limit, OTP atomicity, per-recipient / service-wide OTP limits, admin access-token
  revocation, password hashes in admin responses, mock OTPs in production, localStorage tokens, stale refreshes,
  Redis auth / exposure.

**Bugs**
- Signup zod schema is weaker than Joi (no lowercase/special-char rule), so the server rejects passwords the form accepts.
- `keepPreviousData: true` in `AdminHooks.js` is ignored (v5).
- Cloudinary uploads happen before controller validation; rejected requests and removed variant images are never
  deleted (orphans).

**Structure / inconsistencies**
- **Payments**: read `backend/docs/PAYMENTS.md` before touching money code. Paise everywhere in payment/wallet code,
  `utils/transaction.js` `withTransaction` for every money change (never call Razorpay inside it), idempotency keys on
  every wallet/payment write, `services/user/payment/payment.service.js` owns Razorpay (checkout, verify, webhook,
  reconcile, expiry + refund jobs in `src/jobs/payment.jobs.js`), `orderService.refundForOrderItems` owns refunds.
- Orders: rules in `config/orders.js` (statuses, transitions, 7-day return window, cancel reasons), pure helpers
  in `utils/order.js`, logic in `services/user/order/order.service.js` (placing: one transaction for stock + order + cart
  clear; cancel / return per item) and `services/admin/order/admin.order.service.js`. Customer responses carry
  `canCancel` / `canReturn` flags so the UI never re-implements the rules. COD refunds are manual (`pricing.refundableAmount`);
  online payments are live (Razorpay, wallet, wallet + online; see `backend/docs/PAYMENTS.md`).
- **MLM network** (`migrations/002_network.sql`, `repositories/network/network.repository.js`,
  `services/network/network.service.js`, `/api/admin/network/*`, `/api/user/network`): admin-defined **ranked roles**
  (rank 1 = top; a sponsor must rank strictly above its members), free-form **tags** (fixed colour palette), and
  members in a tree stored as a **nested set** (`lft` / `rgt` / `depth` + `parent_user_id`). Downline =
  `lft BETWEEN me.lft AND me.rgt`, upline = `lft < me.lft AND rgt > me.rgt`. Every `lft`/`rgt` change goes through the
  repository inside `inTreeTransaction` (READ COMMITTED + `pg_advisory_xact_lock`), and lft/rgt always shift in the
  same statement (`openGap` / `closeGap`) because of the `lft < rgt` check. `checkIntegrity()` lists broken invariants.
  Removing a member moves its direct members up to its sponsor; the login stays. Members are `users.account_type =
  'network'`: they log in, see `/profile/network` and can shop, but pay **online only**: their wallet holds level
  bonuses that "Mark as paid" debits, so `createCheckoutOrder` refuses `paymentMethod: 'wallet'` / `useWallet` for them
  (400, `walletService.canPayWithWallet`) and `purchasingAccountOnly` (403) blocks wallet top-ups. `GET /api/user/wallet`
  returns `canUseWallet` and `codEnabled`, which the checkout (`PaymentStep` `methods`) and wallet page use to hide options.
  Their own orders generate level bonuses for themselves (their role's amount, if set) and their upline like any network buyer. Admin UI: `pages/Admin/Network/` (lazy tree + detail panel, roles & tags at
  `/admin/roles-tags`). List view (`components/Admin/Network/MembersList.jsx`): `GET /admin/network/members` filters
  `search`, `roleId`, `tagId`, `status`, `accountType`, `joinedFrom`/`joinedTo` (IST days), `downlineOf` + `levels` (1 = direct only,
  empty = whole downline), `sort` (whitelisted `MEMBER_SORTS`); `GET /admin/network/members/export` takes the same filters and
  returns up to 5,000 rows for the CSV / PDF builders in `memberExport.js` (CSV cells starting with `= + - @` are prefixed with `'`).
- **Referrals** (`migrations/003_referrals.sql`, `services/network/referral.service.js`, `GET /api/user/referrals/:code`
  public + rate-limited): network members whose role ranks above the **referral role** (`network_roles.is_referral_role`,
  one at a time, toggled in Roles & Tags) get an 8-character `users.referral_code` (created on first use; members can replace it with their own, 4–20 letters /
  digits, unique, stored upper-case: `PUT /api/user/network/referral-code`, migration 011, "Choose your own code" in
  `components/Network/ReferralCard.jsx`) and the link `/r/<code>`, which saves a valid code and redirects to `/home`
  (`pages/Referral/ReferralPage.jsx`, no landing page). The frontend remembers the code for 30 days (`utils/referral.js`, localStorage) and sends it with email
  signup (checked before the OTP is sent, kept in the Redis signup record) or Google sign-up (new accounts only). After
  the account is created, `applyReferral` sets `users.referred_by` and places the customer under the referrer with the
  referral role, in the same tree lock as every other tree edit; it never fails the signup. Referred customers stay
  `account_type 'customer'` (they can shop). Customers can't refer (nothing may rank below the referral role).
  **Default sponsor** (migration 009 `store_settings.default_sponsor_user_id`, Admin › Settings › Network,
  `GET`/`PUT /api/admin/settings/network`): signups without a working referral (email and new Google accounts) are placed
  under it with the referral role by `networkService.placeUnderDefaultSponsor` (best effort, never fails the signup; skipped
  while the sponsor is blocked / out of the network / not ranked above the referral role, which the settings response reports
  as `problem`). Admins assign a single customer who is outside the network with `POST /api/admin/network/customers/:userId/place`
  `{ sponsorId }` (`placeCustomer`; User Management › Network column › Assign sponsor, `components/Admin/Users/AssignSponsorModal.jsx`).
  Neither records a referral (`referred_by` stays null); bonuses start with the customer's next confirmed order.
  The admin user list returns `inNetwork` + `sponsor` per row.
  **Referral code after signup** (checkout's `components/Checkout/ReferralCodeBox.jsx`, which replaced the dummy coupon box):
  `GET /api/user/referrals/me/status` → `{ canApply, referred, referrerFirstName }`; `POST /api/user/referrals/apply { code }`
  (auth, 10 / 15 min) records `referred_by` once and places the customer under the referrer (moving them from the default
  sponsor). Only never-referred customer accounts that are outside the network or under the default sponsor can apply, and
  only before their first placed order (`orderRepository.hasPlacedOrder`: unpaid online attempts don't count; status
  `reason: 'has_orders'` once it's too late). A downline member's dashboard leaves out payout notes and the paying admin.
  Members' referral card has a downloadable QR card (`components/Network/ReferralQrModal.jsx`, drawn on a canvas by
  `utils/referralQr.js` with the `qrcode` package).
- **Level bonus** (`migrations/005_level_bonus.sql`, pure rule in `utils/levelBonus.js`, `services/network/bonus.service.js`,
  `/api/admin/bonus/*`, `/api/user/network/earnings`; admin pages Level Bonus + Bonus Payouts): ₹ per unit per product × role
  (`product_bonus_rules`, paise). `bonusService.awardForOrder` runs inside the order's transaction (in a SAVEPOINT, so a bonus
  failure never blocks the order) when it is confirmed: COD / wallet at placement, online in `confirmPaidOrder` /
  `reviveUnpaidOrder`. Dynamic compression: the buyer's own role and the roles ranked above it are walked from the buyer upward (the buyer
  earns their own role's amount on their own orders; nothing when none is set for it); the nearest
  non-blocked upline member holding a role gets its amount × quantity plus everything carried up from roles nobody holds;
  leftovers above the top member are recorded `unallocated` (company keeps). Blocked members count as absent (their amount
  moves up to the next member above). Admins block / unblock and change sponsor from the member drawer's Manage tab
  (block uses `/api/admin/users/:id/block|unblock`). Each award is credited to the earner's wallet
  at once (`level_bonus` source, key `bonus:<itemId>:<earnerId>`, idempotent); "Mark as paid" (`payOut`) settles the
  member's whole unpaid amount, debits the wallet (`bonus_payout`) and marks the rows `paid`. Bonuses are NOT reversed on
  cancellation / return (business decision). Only buyers in the network (referred customers, customers under the default sponsor or assigned by an admin) generate bonuses.
  Bonus Payouts filters (`buildEarnerFilters` in `bonus.repository.js`, shared by `/earners`, `/earners/export`,
  `/entries/export`): search, earner's CURRENT role, login status, downline of a member (+ levels, `withAnchor`), and
  `from`/`to` India-time days on the earned (`created_at`) or paid (`paid_at`) date. Amounts in the list are for the
  filtered bonuses; `owedPaise` is always the whole unpaid amount, which is what "Mark as paid" settles. Quick date
  presets live in `utils/datePresets.js`; CSV writing (formula-safe cells, BOM) in `utils/csv.js`.
- **Member bank details** (migration 012 `member_payout_accounts`, `services/network/payoutAccount.service.js`,
  `GET`/`PUT`/`DELETE /api/admin/network/members/:userId/payout-account` + `POST .../reveal`): admins only (members never see
  them). Holder name, account number (entered twice, 9–18 digits), IFSC, optional bank / branch. The account number is
  encrypted with AES-256-GCM (`utils/fieldEncryption.js`, env `PAYOUT_DETAILS_KEY`, 64 hex; without it the endpoints
  answer 503 / `configured: false`; never change the key once details exist) and only its last 4 digits are returned,
  except by `reveal`. Save / delete / reveal are audit-logged; `SECRET_FIELD` redacts `accountNumber` fields. UI:
  `components/Admin/Network/PayoutAccountSection.jsx` in the member panel › Manage (editable) and Bonus payouts'
  "Mark as paid" (read-only, Show / Copy).
- Admin › Insights (`/admin/insights`, `GET /api/admin/reports/insights?period=7d|30d|90d|12m`): one read-only call,
  `services/admin/report/admin.insights.service.js` + `repositories/admin/insights.repository.js` (reuses the order
  repository's sales queries). Each period is compared with the same-length period before; rates change in points.
  Chart series colours come from `SERIES_COLORS` in `utils/report.js` (validated order; assign by entity, never cycle);
  multi-series charts always carry a legend and a "Show data" table (`components/Admin/Insights/insightsUi.jsx`).
- Member dashboard (network accounts only): `/profile` renders `pages/Profile/MemberDashboardPage.jsx` instead of the
  shopping dashboard when `user.accountType === "network"` (`ProfileHome` in `routes/user/UserRoutes.jsx`), fed by
  `GET /api/user/network/dashboard?period=7d|30d|90d|12m` (`services/network/memberDashboard.service.js`, 403 for
  customer accounts). It shares only what My Network shows (team names / roles, buyers' first names). Network
  accounts land there after login (`postLoginPath(state, user)`) and also get My Orders / My Addresses / Wishlist
  (`customerOnly` in `ProfileNav` / `ACCOUNT_LINKS` would hide a link from them; nothing uses it now).
  Members can open the dashboard of anyone in their downline (any depth): `/profile/network/members/:userId`
  (`pages/Profile/DownlineDashboardPage.jsx`) ← `GET /api/user/network/members/:userId/dashboard` (`getDownlineDashboard`:
  same data minus the referral link, plus `viewer: { level, path }`; 404 for anyone outside the caller's downline). Both pages
  render `components/Network/MemberDashboardView.jsx`; the member lists there and the My Network tree link to it.
- Wallet (`services/user/wallet/wallet.service.js`): money in integer **paise** (orders stay in rupees; convert with
  `toPaise`). Read-only API (`GET /api/user/wallet`, `/transactions`); only server code credits it. `credit`/`debit` are
  idempotent via a unique `idempotencyKey` (`refund:<orderId>:<itemId>`) and join the caller's transaction. Online-paid
  orders (`isPrepaid`: online and/or wallet) refund received returns and cancelled lines (`refundForItemPaise`, item `refund`,
  `pricing.refundedAmount`, payment status `partially_refunded`/`refunded`); COD orders never do. Top-ups go through
  Razorpay (`POST /api/user/wallet/topup`, credited only after verification).
- **Shipping** (migration 008): admin-set in Admin › Settings (`/admin/settings`, `GET`/`PUT /api/admin/settings/shipping`,
  one-row `store_settings` via `repositories/system/settings.repository.js`): a flat `shippingFee` per order (default ₹50) and two
  optional free-shipping rules, `freeShippingMinQty` (all units in the cart count) and `freeShippingMinAmount` (subtotal);
  null turns a rule off, either one met makes the order free. Each product has `charges_shipping` (Products list › Shipping fee
  switch, `PATCH /api/admin/products/:id/shipping`); the fee applies only when at least one available cart line's product has it
  on. The rule is the pure `shippingFor` in `utils/shipping.js`, used by the cart summary (`shipping`, `unitsForFreeShipping`,
  `amountForFreeShipping`); checkout charges exactly `cart.summary.shipping` and orders keep it in `pricing.shipping`.
  Frontend hint text: `freeShippingHint` (`utils/checkout.js`) + `FreeShippingText` (`components/Cart/FreeShippingBar.jsx`).
  Every free-delivery claim on the storefront comes from the public `GET /api/user/store/shipping`
  (`services/user/store/store.service.js`: fee + free-shipping rules only; hook `useShippingOffer` / `useShippingOfferData`)
  through the wording helpers in `utils/shippingOffer.js`: Shop / Cart banner, home trust card and CTA, the top announcement
  bar, the product page delivery line, and the "Free Delivery" badges (`shipsFreeAlone`). Never hardcode an amount or rule.
- Some products share variant `_id`s (duplicated product documents). Orders, stock and the wishlist use product + variant
  together; the cart's one-line-per-variant check does not.
- **Guest cart**: visitors who aren't logged in can add to cart. Their lines live in localStorage (`utils/guestCart.js`,
  `cns_guest_cart`, same limits as the server: 10 per variant, 50 lines); `/cart` is public. The page is built by
  `POST /api/user/cart/guest` (+ `/guest/recommendations`), public and rate-limited per IP, from live product data
  (`cartService.previewGuestCart`, line ids `<productId>-<variantId>`). The cart hooks in `hooks/Cart/CartHooks.js` switch
  to the guest cart when logged out, so callers don't change. Checkout and Move to Wishlist need an account. After login /
  signup `useGuestCartMerge` (mounted in `App.jsx`) sends the lines to `POST /api/user/cart/merge` (`mergeGuestCart`: adds
  each line capped at min(10, stock), skips what can't be added), then empties the guest cart; account cart queries wait
  for it. Never merged while an admin views as a customer; a failed merge keeps the guest cart for the next login.
- **Option products** (migration 013, `utils/variantOptions.js` on both sides): `products.options` (`[{ name, values }]`, max 3 groups,
  `[]` = simple product) and one normal `product_variants` row per combination (`option_values`, plus `contents`, `pieces`, `mrp`, `sku`,
  `note`), so cart, stock, orders and refunds treat it like any other variant. Combinations are switched off, never deleted. The shop
  lists one card per option product and one per variant of a simple product. Admin edit page: `/admin/products/:id`.
- The wishlist is per VARIANT (unique `(user_id, product_id, variant_id)`). `/ids` returns `[{ itemId, productId, variantId }]`; remove / move-to-cart use
  the item id (`/items/:itemId`). Frontend `useWishlistIds` is a Map keyed `wishlistKeyOf(productId, variantId)`.
- Addresses can carry an optional map pin: `location` GeoJSON Point **[lng, lat]** in the API (stored as
  `longitude` / `latitude` columns; Joi rejects points outside India) + `formattedAddress`. One default address per user
  is enforced by a partial unique index. The address form's map (`components/Address/LocationPicker.jsx`, lazy `mapbox-gl`)
  and reverse geocoding need `VITE_MAPBOX_ACCESS_TOKEN`; without it the location section is hidden. Pincodes are checked
  against India Post (`constants/externalApis.js`), failing open when it's down.
- `repositories/admin/` is empty; admin services use `repositories/user/*`. `AuthService.adminLogin` is dead code
  duplicating `AdminAuthService.adminLogin`.
- Some admin endpoints still validate ad hoc (some in controllers).
- `utils/email.js` reads `process.env` directly. There's no backend lint or tests anywhere.
- Frontend `npm ci` fails on a peer conflict (`vite-plugin-pwa@1.1.0` doesn't list Vite 8); use
  `npm ci --legacy-peer-deps` until the plugin is upgraded. `--legacy-peer-deps` skips peer dependencies, so `react-is`
  (needed by `recharts`) is listed in `package.json` explicitly; keep it there.
- Production nginx configs (security headers, CSP report-only, API proxy) live in `deploy/nginx/`; keep them in step
  with the server and add new third-party hosts (scripts, APIs, images) to the CSP there.
- `backend/test_real.png` (1×1 test image) is committed in the backend root.
- Frontend: flat `services/AdminService.js` + single `hooks/Admin/AdminHooks.js` instead of per-feature folders.
- Service and hook file casing is mixed (`Auth/authService.js`, `AdminService.js`, `AuthHooks.js`).
- `AdminRoutes.jsx` redefines a local `FRONTEND_ROUTES`. Many paths are hardcoded (`"/home"`, `"/admin/products"`,
  axios `/user/auth/refresh`). `FRONTEND_ROUTES` lacks the admin sub-pages.
- `pages/Auth/AuthPage.jsx` is unused (not routed) and has lint errors. Login and Signup share `components/Auth/AuthLayout.jsx`.
- Track My Order (`/track-order`) searches the customer's own order list (no API lookup by number), so it needs a login. Unknown URLs render `pages/NotFound/NotFoundPage.jsx` (catch-all in both route files); admin pages without an
  admin session render it too (`AdminRoute`), so the admin area isn't advertised. Only `/admin/login` stays reachable. Only `/home` is lazy-loaded.
- `index.css` still has unused `.btn-*` classes. `tailwind.config.js` is ignored by v4, autoprefixer in
  `postcss.config.js` is redundant, and `App.css` is empty.
- Admin sidebar (`w-64`, open by default) isn't mobile-friendly. `AdminHeader` shows hardcoded "System Admin"
  and its email.
- `frontend/README.md` is the stock Vite template.
