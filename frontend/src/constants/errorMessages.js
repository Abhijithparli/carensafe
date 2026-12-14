// Admin API refusals that end the admin session (must match admin.auth.service exactly)
export const ADMIN_ERRORS = {
  ADMIN_REQUIRED: "Admin access required.",
};

// "View as customer": the API refuses every change made with a view-only token (must match auth.middleware exactly)
export const IMPERSONATION_ERRORS = {
  VIEW_ONLY: "View only: changes are not allowed while viewing as a customer.",
};

export const USER_ERRORS = {
  USER_BLOCKED: "Your account is blocked.", // Must match the backend's blocked message exactly (login, refresh, authMiddleware)
  SESSION_ENDED: "Your session has ended. Please log in again.", // auth.service: revoked sessions (403 when the token belongs to an admin)
};
