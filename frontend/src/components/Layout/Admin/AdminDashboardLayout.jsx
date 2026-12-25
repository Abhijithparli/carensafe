import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import { clearAdminSession } from "../../../store/slices/adminSessionSlice";
import { useAdminLogout } from "../../../hooks/Auth/AuthHooks";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import { useEndImpersonation } from "../../../hooks/Admin/ImpersonationHooks";

const AdminDashboardLayout = () => {
  const dispatch = useDispatch();
  // Phones / tablets: a drawer, closed until asked for. Desktop: a column that can be collapsed.
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutate: logout } = useAdminLogout();
  const endImpersonation = useEndImpersonation();

  // Revokes the admin refresh cookie, then ends only the admin session (a customer session in this browser stays)
  // and drops the cached admin data. Done even if the request fails, so logging out always works.
  const handleLogout = () =>
    logout(undefined, {
      onSettled: () => {
        // A "View as customer" session started by this admin ends with the admin session
        endImpersonation({ navigate: false });
        dispatch(clearAdminSession());
        queryClient.removeQueries({ predicate: (query) => String(query.queryKey[0]).startsWith("admin_") });
        navigate(FRONTEND_ROUTES.ADMIN_LOGIN, { replace: true });
      },
    });

  return (
    <div data-admin className="flex min-h-screen bg-[#f7f8fb] font-sans text-slate-800">
      <AdminSidebar isOpen={isDrawerOpen} isCollapsed={isCollapsed} onClose={() => setIsDrawerOpen(false)} />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader onOpenMenu={() => setIsDrawerOpen(true)} onToggleSidebar={() => setIsCollapsed((current) => !current)} handleLogout={handleLogout} />

        {/* Page Content */}
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminDashboardLayout;
