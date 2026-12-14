import { lazy, Suspense } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { FRONTEND_ROUTES } from "../constants/frontendRoutes";

const NotFoundPage = lazy(() => import("../pages/NotFound/NotFoundPage"));

/**
 * Admin pages need an admin session (the API checks it too, on every request). Without one they answer like any
 * unknown URL (the 404 page), so visitors can't tell that an admin area exists. `guestOnly` (the login page):
 * already logged in → dashboard.
 */
const AdminRoute = ({ guestOnly = false }) => {
  const hasSession = useSelector((state) => Boolean(state.adminSession?.accessToken && state.adminSession?.user?.isAdmin));

  if (guestOnly) return hasSession ? <Navigate to={FRONTEND_ROUTES.ADMIN_DASHBOARD} replace /> : <Outlet />;
  if (hasSession) return <Outlet />;
  return (
    <Suspense fallback={null}>
      <NotFoundPage />
    </Suspense>
  );
};

export default AdminRoute;
