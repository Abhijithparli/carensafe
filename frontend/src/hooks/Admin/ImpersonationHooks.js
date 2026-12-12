import { useCallback } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getImpersonations, revokeImpersonationToken, startImpersonation } from "../../services/Admin/impersonationService";
import { setAuthUser, clearAuth } from "../../store/slices/authSlice";
import { setAccessToken, clearAccessToken, setImpersonation } from "../../store/slices/tokenSlice";
import { FRONTEND_ROUTES, postLoginPath } from "../../constants/frontendRoutes";

const IMPERSONATION_KEY = "admin_impersonations";

// Customer data in the query cache (everything that isn't admin data). Dropped when a view-only session starts and ends,
// so one customer's orders, cart or wallet can never show up in another session.
const isCustomerQuery = (query) => !String(query.queryKey[0]).startsWith("admin_");

// The latest "view as customer" sessions for one account (audit log), fetched only while `enabled` (dialog open)
export const useImpersonationHistory = (userId, enabled) =>
    useQuery({
        queryKey: [IMPERSONATION_KEY, userId],
        queryFn: () => getImpersonations(userId),
        enabled: Boolean(userId && enabled),
    });

// A real customer logged in in this browser (a view-only session would replace it)
export const useHasCustomerSession = () =>
    useSelector((state) => Boolean(state.auth?.user && !state.auth.user.impersonated && state.token?.accessToken));

/**
 * Starts "view as customer": puts the view-only customer session in memory (never persisted, see store.js), drops
 * cached customer data and opens the customer's start page. returnTo: the admin page to come back to on Exit.
 */
export const useStartImpersonation = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ userId }) => startImpersonation(userId),
        onSuccess: (response, { returnTo }) => {
            const { user, accessToken, expiresAt } = response.data;
            queryClient.removeQueries({ predicate: isCustomerQuery });
            queryClient.invalidateQueries({ queryKey: [IMPERSONATION_KEY, user.id] });
            dispatch(setAccessToken(accessToken));
            dispatch(setAuthUser({ ...user, impersonated: true }));
            dispatch(
                setImpersonation({
                    name: [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email,
                    email: user.email,
                    expiresAt,
                    returnTo: returnTo || FRONTEND_ROUTES.ADMIN_USERS,
                })
            );
            navigate(postLoginPath(null, user));
        },
    });
};

/**
 * Ends "view as customer" (Exit, expiry, admin logout): revokes the token on the server (best effort), forgets the
 * customer session and its cached data, and goes back to the admin page it started from (unless navigate: false).
 */
export const useEndImpersonation = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const store = useStore();
    return useCallback(
        ({ navigate: shouldNavigate = true } = {}) => {
            const { token } = store.getState();
            if (!token?.impersonation) return;
            const returnTo = token.impersonation.returnTo || FRONTEND_ROUTES.ADMIN_USERS;
            if (token.accessToken) revokeImpersonationToken(token.accessToken).catch(() => {});
            dispatch(clearAuth());
            dispatch(clearAccessToken());
            queryClient.removeQueries({ predicate: isCustomerQuery });
            if (shouldNavigate) navigate(returnTo, { replace: true });
        },
        [dispatch, navigate, queryClient, store]
    );
};
