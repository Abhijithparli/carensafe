# Care N Safe audit TODO list

Audit date: 28 November 2026. Track the backend security findings and frontend security and functional findings below. Security fixes landed with the PostgreSQL migration on 30 November 2026; the functional items and deployment checks are still open.

## High priority

- [x] **Restrict Redis access and configure authentication.**
  [docker-compose.yml](docker-compose.yml) publishes Redis on host port `6380` without credentials. If the port is reachable through the host firewall, attackers could read OTPs, manipulate password-reset records, and delete session revocations. Remove public port publishing, restrict Redis to trusted clients, and configure authentication. Check the duplicate configuration in [frontend/docker-compose.yml](frontend/docker-compose.yml) too. Verify that untrusted clients cannot access Redis.
  **Done (2026-11-30):** Redis now requires a password, admin commands are disabled and the port is bound to 127.0.0.1; the duplicate compose files were removed.

- [x] **Match proxy trust to the actual deployment.**
  [backend/src/app.js](backend/src/app.js) sets `trust proxy` to `1`, while Docker publishes the API directly on port `3000`. Direct callers could spoof `X-Forwarded-For` to bypass IP-based login and OTP limits. Restrict direct access to the API and trust only the intended proxy addresses. Verify that changing forwarded headers cannot bypass rate limits.
  **Done (2026-11-30):** `trust proxy` now comes from `TRUST_PROXY` (default off, `true` rejected) and the API port is bound to 127.0.0.1. Set it to the real proxy when deploying.

## Medium priority backend security

- [x] **Exclude password hashes from admin user responses.**
  [backend/src/repositories/user/user.repository.js](backend/src/repositories/user/user.repository.js) retrieves complete user documents, and [backend/src/controllers/admin/user/admin.user.controller.js](backend/src/controllers/admin/user/admin.user.controller.js) returns them when listing, blocking, and unblocking users. Return an explicit allowlist of safe fields. Verify that none of these responses includes `password` or other authentication internals.
  **Done (2026-11-30):** Admin user list / block / unblock return an explicit safe-field allowlist (`toSafeUser`).

- [x] **Revoke admin access tokens on logout.**
  [backend/src/services/admin/auth/admin.auth.service.js](backend/src/services/admin/auth/admin.auth.service.js) revokes only the refresh token, and [backend/src/middlewares/adminAuth.middleware.js](backend/src/middlewares/adminAuth.middleware.js) does not check access-token revocation. A copied access token can remain usable until expiry, which defaults to 15 minutes. End the complete admin session and verify that its access and refresh tokens are rejected after logout.
  **Done (2026-11-30):** Admin logout blacklists the access token; `adminAuth.middleware` checks the blacklist and `tokensValidAfter`.

- [x] **Make OTP attempt counting and consumption atomic.**
  [backend/src/services/user/auth/auth.service.js](backend/src/services/user/auth/auth.service.js) and [backend/src/services/user/user/user.service.js](backend/src/services/user/user/user.service.js) use separate Redis reads and writes for OTP records. An isolated check with mocked dependencies submitted 10 concurrent incorrect reset codes but recorded only one attempt. Use atomic Redis operations for signup, password reset, and email changes. Verify that concurrent attempts cannot exceed the allowed count or consume the same code more than once.
  **Done (2026-11-30):** Signup, password reset and email change use an atomic Redis Lua check (`redisUtil.checkOtp`); reset tokens use GETDEL. 10 concurrent wrong codes now record exactly the allowed attempts.

- [x] **Add overall limits for email and signup abuse.**
  [backend/src/middlewares/rateLimit.middleware.js](backend/src/middlewares/rateLimit.middleware.js) limits OTP sending by IP/email combination, allowing a caller to obtain fresh allowances by changing recipients. The global limiter in [backend/src/app.js](backend/src/app.js) is disabled. Add independent limits per IP, recipient, and service, including signup hashing work. Verify that varying recipients cannot create unrestricted email traffic.
  **Done (2026-11-30):** OTP sends are limited per IP+recipient, per IP, per recipient and service-wide; the global `/api` limiter is on (`GLOBAL_RATE_LIMIT`).

- [x] **Disable mock OTP delivery in production.**
  [backend/src/services/user/auth/email.service.js](backend/src/services/user/auth/email.service.js) logs verification codes and reports success whenever `SMTP_USER` is missing, including in production. Restrict mock delivery to development and require working SMTP configuration in production. Verify that production logs never contain OTPs and missing SMTP produces a clear configuration failure.
  **Done (2026-11-30):** Production refuses to start without SMTP and the mock path throws in production.

## Medium priority frontend security and behavior

- [x] **Stop persisting access tokens in localStorage.**
  [frontend/src/store/store.js](frontend/src/store/store.js) persists the customer token and admin session. Scripts running on the same origin could read these tokens, increasing the impact of XSS or a compromised third-party script. Keep access tokens in memory and restore sessions through the existing HttpOnly refresh cookies. Verify that persisted Redux state contains no access tokens. This finding does not establish an XSS vulnerability.
  **Done (2026-11-30):** Tokens are memory-only; `SessionRestore` restores sessions from the HttpOnly refresh cookies on load.

- [x] **Ignore token refresh results after a session ends.**
  [frontend/src/api/axios.js](frontend/src/api/axios.js) unconditionally saves customer and admin refresh responses. A delayed response can repopulate tokens after local logout; this was reproduced with mocked dependencies. Cancel or ignore results from an ended or replaced session. Verify that a refresh completing after logout or an account change cannot restore the previous session.
  **Done (2026-11-30):** Refreshes compare the session identity before and after and discard results for an ended / replaced session.

- [ ] **Preserve checkout idempotency when a response is lost.**
  [frontend/src/pages/Checkout/CheckoutPage.jsx](frontend/src/pages/Checkout/CheckoutPage.jsx) creates a new idempotency key after every checkout error. If an online order was created but its response was lost, retrying can create another pending order and reserve stock again. Reuse the original key when the result is uncertain and reconcile the existing attempt. Verify that retrying after a dropped response returns the same order.

- [ ] **Handle cancelled and refunded payment outcomes explicitly.**
  [frontend/src/hooks/Payment/usePaymentFlow.js](frontend/src/hooks/Payment/usePaymentFlow.js) calls `onSuccess` without checking `orderStatus` or `refundedInFull`. An isolated check confirmed that a cancelled, fully refunded outcome still invokes the success callback. Update checkout navigation and [frontend/src/pages/Checkout/OrderSuccessPage.jsx](frontend/src/pages/Checkout/OrderSuccessPage.jsx) to show the actual outcome. Verify that cancelled or refunded orders do not display a successful placement or shipping promise.

## Low priority frontend behavior

- [ ] **Update admin pagination to React Query v5 options.**
  [frontend/src/hooks/Admin/AdminHooks.js](frontend/src/hooks/Admin/AdminHooks.js) uses the removed `keepPreviousData: true` option for user and product queries. Use `placeholderData: keepPreviousData`, as other hooks already do. Verify that existing rows stay visible while the next page or search result loads.

## Follow-up verification

- [x] **Complete dependency vulnerability checks for both applications.**
  Both lockfile-only `npm audit` attempts failed with `EAI_AGAIN` while resolving the npm registry. Rerun the checks when registry access works and review any advisories. Dependency vulnerability status remains unknown.
  **Done (2026-11-30):** `npm audit --omit=dev`: 0 vulnerabilities in backend and frontend (2026-11-30).

- [ ] **Verify production network exposure and proxy routing.**
  Inspect the deployed firewall rules, published ports, and reverse proxy configuration to establish whether the Redis and forwarded-header risks are externally reachable. Deployment exposure was not tested during the audit.

- [ ] **Run frontend lint, build, and browser checks.**
  Frontend dependencies were absent, so lint, production build, and browser behavior remain unverified. After dependencies are available, check login/logout during refresh, checkout retries after lost responses, cancelled/refunded payment screens, and admin pagination. The isolated checks above used mocked dependencies rather than live services.
