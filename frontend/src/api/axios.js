import axios from "axios";
import { store } from "../store/store";
import { setAccessToken, clearAccessToken } from "../store/slices/tokenSlice";
import { setAdminSession, clearAdminSession } from "../store/slices/adminSessionSlice";
import { clearAuth } from "../store/slices/authSlice";
import { ADMIN_ERRORS, USER_ERRORS } from "../constants/errorMessages";
import { API_ROUTES } from "../constants/apiRoutes";
import { FRONTEND_ROUTES } from "../constants/frontendRoutes";

// The API serves every route under /api. A VITE_API_BASE_URL set without it (https://api.carensafe.life) would send
// every request to a route that doesn't exist (404), so /api is added when it's missing.
const rawApiBase = (import.meta.env.VITE_API_BASE_URL || "").trim().replace(/\/+$/, "");
const apiBase = rawApiBase && !/\/api$/i.test(rawApiBase) ? `${rawApiBase}/api` : rawApiBase;

export const AxiosInstance = axios.create({
  baseURL: apiBase,
  withCredentials: true,
});

// Admin API calls (/admin/...) use the admin session; everything else the customer session
const isAdminRequest = (config) => config?.url?.startsWith("/admin/");

AxiosInstance.interceptors.request.use((config) => {
  const state = store.getState();
  const token = isAdminRequest(config) ? state.adminSession?.accessToken : state.token?.accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// One refresh at a time per session: requests that fail together share it (a rotated refresh token can only be used
// once, so parallel refreshes would log the user out)
const refreshing = { user: null, admin: null };
const refreshOnce = (kind, run) => {
  if (!refreshing[kind]) {
    refreshing[kind] = run().finally(() => {
      refreshing[kind] = null;
    });
  }
  return refreshing[kind];
};

// Who a session belongs to right now. A refresh only applies its result if this is unchanged when it completes: a
// refresh that finishes after a logout (or after another account logged in) must not bring the old session back.
const userIdentity = () => store.getState().auth?.user?.id || null;
const adminIdentity = () => store.getState().adminSession?.user?.id || null;

const sessionChanged = () => {
  const error = new Error("The session changed while it was being refreshed.");
  error.sessionChanged = true;
  return error;
};

const refreshUser = () =>
  refreshOnce("user", async () => {
    const startedFor = userIdentity();
    const response = await axios.post(`${apiBase}${API_ROUTES.AUTH.REFRESH}`, {}, { withCredentials: true });
    if (!startedFor || userIdentity() !== startedFor) throw sessionChanged();
    const accessToken = response.data?.data?.accessToken || response.data?.accessToken;
    store.dispatch(setAccessToken(accessToken));
    return accessToken;
  });

const refreshAdmin = () =>
  refreshOnce("admin", async () => {
    const startedFor = adminIdentity();
    const response = await axios.post(`${apiBase}${API_ROUTES.ADMIN_AUTH.REFRESH}`, {}, { withCredentials: true });
    if (!startedFor || adminIdentity() !== startedFor) throw sessionChanged();
    store.dispatch(setAdminSession(response.data.data));
    return response.data.data.accessToken;
  });

/**
 * Page load: access tokens aren't persisted, so a remembered customer / admin gets a fresh access token from the
 * HttpOnly refresh cookie. A refresh that fails means the session is over: that user is forgotten here too.
 */
export const restoreSessions = async () => {
  const state = store.getState();
  const tasks = [];
  if (state.auth?.user && !state.token?.accessToken) {
    tasks.push(
      refreshUser().catch((error) => {
        if (!error.sessionChanged) {
          store.dispatch(clearAccessToken());
          store.dispatch(clearAuth());
        }
      })
    );
  }
  if (state.adminSession?.user && !state.adminSession?.accessToken) {
    tasks.push(
      refreshAdmin().catch((error) => {
        if (!error.sessionChanged) store.dispatch(clearAdminSession());
      })
    );
  }
  await Promise.all(tasks);
};

const endAdminSession = () => {
  store.dispatch(clearAdminSession());
  if (!window.location.pathname.startsWith(FRONTEND_ROUTES.ADMIN_LOGIN)) {
    window.location.href = FRONTEND_ROUTES.ADMIN_LOGIN;
  }
};

// Skip token refresh for auth endpoints (login, signup, OTPs, google, forgot / reset password, refresh, logout, admin auth)
const authPaths = [
  "/login",
  "/signup",
  "/verify-otp",
  "/resend-otp",
  "/google",
  "/forgot-password",
  "/verify-reset-otp",
  "/reset-password",
  "/refresh",
  "/logout",
  "/admin/auth/"
];

AxiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const isAuthRoute = authPaths.some((path) => originalRequest?.url?.includes(path));

    if (isAdminRequest(originalRequest)) {
      // No longer an admin (flag removed / blocked): the admin session ends
      if (status === 403 && (message === ADMIN_ERRORS.ADMIN_REQUIRED || message === USER_ERRORS.USER_BLOCKED)) {
        endAdminSession();
        return Promise.reject(error);
      }
      if (status === 401 && !originalRequest._retry && !isAuthRoute) {
        originalRequest._retry = true;
        try {
          const accessToken = await refreshAdmin();
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return AxiosInstance(originalRequest);
        } catch (refreshError) {
          // A refresh outdated by a logout / account switch changes nothing
          if (!refreshError.sessionChanged) endAdminSession();
          return Promise.reject(refreshError);
        }
      }
      return Promise.reject(error);
    }

    // "View as customer": no refresh exists for a view-only session. An expired / revoked token, a customer who was
    // blocked or an admin who lost access ends it and goes back to the admin page it started from (a full load, so
    // nothing of the customer's data stays in memory; the admin session is restored from its cookie).
    const impersonation = store.getState().token?.impersonation;
    if (impersonation) {
      const sessionOver =
        (status === 401 && !isAuthRoute) ||
        (status === 403 && [ADMIN_ERRORS.ADMIN_REQUIRED, USER_ERRORS.USER_BLOCKED, USER_ERRORS.SESSION_ENDED].includes(message));
      if (sessionOver) {
        store.dispatch(clearAuth());
        store.dispatch(clearAccessToken());
        window.location.href = impersonation.returnTo || FRONTEND_ROUTES.ADMIN_USERS;
      }
      return Promise.reject(error);
    }

    if (status === 403 && message === USER_ERRORS.USER_BLOCKED) {
      store.dispatch(clearAccessToken());
      window.location.href = "/login";
      return Promise.reject(error);
    }

    if (status === 401 && !originalRequest._retry && !isAuthRoute) {
      originalRequest._retry = true;

      try {
        const accessToken = await refreshUser();
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return AxiosInstance(originalRequest);
      } catch (refreshError) {
        if (!refreshError.sessionChanged) store.dispatch(clearAccessToken());
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);
