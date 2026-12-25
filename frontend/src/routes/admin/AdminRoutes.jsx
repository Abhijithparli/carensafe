import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Loader2 } from "lucide-react";
import AdminLoginPage from "../../pages/Admin/Auth/AdminLoginPage";
import AdminDashboardLayout from "../../components/Layout/Admin/AdminDashboardLayout";
import AdminRoute from "../AdminRoute";
import AdminUsersPage from "../../pages/Admin/Users/AdminUsersPage";
import AdminProductsPage from "../../pages/Admin/Products/AdminProductsPage";
import AdminAddProductPage from "../../pages/Admin/Products/AdminAddProductPage";
import AdminEditProductPage from "../../pages/Admin/Products/AdminEditProductPage";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";

const AdminDashboardPage = lazy(() => import("../../pages/Admin/Dashboard/AdminDashboardPage"));
const AdminInsightsPage = lazy(() => import("../../pages/Admin/Insights/AdminInsightsPage"));
const AdminSalesReportsPage = lazy(() => import("../../pages/Admin/SalesReports/AdminSalesReportsPage"));
const AdminOrdersPage = lazy(() => import("../../pages/Admin/Orders/AdminOrdersPage"));
const AdminOrderDetailPage = lazy(() => import("../../pages/Admin/Orders/AdminOrderDetailPage"));
const AdminReturnsPage = lazy(() => import("../../pages/Admin/Returns/AdminReturnsPage"));
const AdminNetworkPage = lazy(() => import("../../pages/Admin/Network/AdminNetworkPage"));
const AdminNetworkSettingsPage = lazy(() => import("../../pages/Admin/Network/AdminNetworkSettingsPage"));
const AdminLevelBonusPage = lazy(() => import("../../pages/Admin/Network/AdminLevelBonusPage"));
const AdminBonusPayoutsPage = lazy(() => import("../../pages/Admin/Network/AdminBonusPayoutsPage"));
const AdminTestResetPage = lazy(() => import("../../pages/Admin/System/AdminTestResetPage"));
const AdminAuditLogPage = lazy(() => import("../../pages/Admin/Audit/AdminAuditLogPage"));
const AdminSettingsPage = lazy(() => import("../../pages/Admin/Settings/AdminSettingsPage"));
const AdminContentPage = lazy(() => import("../../pages/Admin/Content/AdminContentPage"));
const NotFoundPage = lazy(() => import("../../pages/NotFound/NotFoundPage"));

// Child paths are relative to the /admin/* mount
const toRelative = (path) => path.replace(/^\/admin\//, "");

const AdminPageLoader = () => (
  <div className="flex justify-center py-24">
    <Loader2 size={32} aria-label="Loading" className="animate-spin text-indigo-600" />
  </div>
);

// Lazy pages load inside the layout, so the sidebar stays while their code downloads
const withLoader = (page) => <Suspense fallback={<AdminPageLoader />}>{page}</Suspense>;

const AdminRoutes = () => {
  return (
    <Routes>
      {/* Login: only without an admin session */}
      <Route element={<AdminRoute guestOnly />}>
        <Route path={toRelative(FRONTEND_ROUTES.ADMIN_LOGIN)} element={<AdminLoginPage />} />
      </Route>

      {/* Every admin page needs an admin session */}
      <Route element={<AdminRoute />}>
        {/* Full screen: the website itself with editing tools around it */}
        <Route path={toRelative(FRONTEND_ROUTES.ADMIN_CONTENT)} element={withLoader(<AdminContentPage />)} />
        <Route element={<AdminDashboardLayout />}>
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_DASHBOARD)} element={withLoader(<AdminDashboardPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_INSIGHTS)} element={withLoader(<AdminInsightsPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_USERS)} element={<AdminUsersPage />} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_PRODUCTS)} element={<AdminProductsPage />} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_EDIT_PRODUCT)} element={<AdminEditProductPage />} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_ADD_PRODUCTS)} element={<AdminAddProductPage />} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_ORDERS)} element={withLoader(<AdminOrdersPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_ORDER_DETAIL)} element={withLoader(<AdminOrderDetailPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_RETURNS)} element={withLoader(<AdminReturnsPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_SALES_REPORTS)} element={withLoader(<AdminSalesReportsPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_NETWORK)} element={withLoader(<AdminNetworkPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_NETWORK_SETTINGS)} element={withLoader(<AdminNetworkSettingsPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_LEVEL_BONUS)} element={withLoader(<AdminLevelBonusPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_BONUS_PAYOUTS)} element={withLoader(<AdminBonusPayoutsPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_TEST_RESET)} element={withLoader(<AdminTestResetPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_AUDIT_LOG)} element={withLoader(<AdminAuditLogPage />)} />
          <Route path={toRelative(FRONTEND_ROUTES.ADMIN_SETTINGS)} element={withLoader(<AdminSettingsPage />)} />
        </Route>
      </Route>

      {/* Unknown /admin/... URLs look like any other missing page */}
      <Route path="*" element={<Suspense fallback={null}><NotFoundPage /></Suspense>} />
    </Routes>
  );
};

export default AdminRoutes;
