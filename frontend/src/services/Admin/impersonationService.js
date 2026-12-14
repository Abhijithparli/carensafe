import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// "View as customer". data: { user, accessToken, expiresAt }: a 30-minute, view-only customer session (no refresh)
export const startImpersonation = async (userId) => (await AxiosInstance.post(API_ROUTES.ADMIN_USERS.IMPERSONATE(userId))).data;

// data: the latest sessions for this account [{ adminName, adminEmail, createdAt, ... }], newest first
export const getImpersonations = async (userId) => (await AxiosInstance.get(API_ROUTES.ADMIN_USERS.IMPERSONATIONS(userId))).data;

// Revokes the view-only token on the server (the customer logout endpoint blacklists the Bearer token it is sent)
export const revokeImpersonationToken = async (accessToken) =>
    (await AxiosInstance.post(API_ROUTES.AUTH.LOGOUT, {}, { headers: { Authorization: `Bearer ${accessToken}` } })).data;
