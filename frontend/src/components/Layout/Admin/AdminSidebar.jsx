import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { useGetAdminOrderStats } from "../../../hooks/Admin/OrderHooks";
import { useGetTestResetStatus } from "../../../hooks/Admin/SystemHooks";
import { NAV_GROUPS, activeNavItem } from "./adminNav";

// Fixed column from lg up (can be collapsed); a drawer over the page below that
const AdminSidebar = ({ isOpen, isCollapsed, onClose }) => {
  const { pathname } = useLocation();
  const activePath = activeNavItem(pathname)?.path;
  // Pending return requests, shown as a badge on Returns
  const { data: statsData } = useGetAdminOrderStats();
  const badges = { pendingReturns: statsData?.data?.pendingReturns || 0 };
  const { data: resetData } = useGetTestResetStatus();
  const visible = { testReset: Boolean(resetData?.data?.enabled) };

  return (
    <>
      {isOpen && <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" />}
      <aside
        aria-label="Admin menu"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-shrink-0 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0 lg:visible ${
          isOpen ? "translate-x-0" : "invisible -translate-x-full"
        } ${isCollapsed ? "lg:hidden" : ""}`}
      >
        <div className="flex h-16 flex-shrink-0 items-center justify-between px-5">
          <Link to={FRONTEND_ROUTES.ADMIN_DASHBOARD} className="flex items-center gap-2.5 no-underline">
            <img src="/logo.webp" alt="Care N Safe" className="h-8 object-contain" />
            <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[11px] font-bold text-indigo-600">Admin</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-6">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mt-4">
              <p className="px-3 pb-1.5 text-[12px] font-semibold text-slate-400">{group.label}</p>
              <ul className="flex flex-col gap-0.5">
                {group.items
                  .filter((item) => !item.onlyWhen || visible[item.onlyWhen])
                  .map(({ label, icon: Icon, path, badge }) => {
                    const isActive = path === activePath;
                    return (
                      <li key={path}>
                        <Link
                          to={path}
                          onClick={onClose}
                          aria-current={isActive ? "page" : undefined}
                          className={`flex h-10 items-center gap-3 rounded-xl px-3 text-[14px] no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                            isActive ? "bg-indigo-50 font-semibold text-indigo-700" : "font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          <Icon size={18} aria-hidden="true" className={isActive ? "text-indigo-600" : "text-slate-400"} />
                          {label}
                          {badge && badges[badge] > 0 && (
                            <span
                              className="ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-amber-100 px-1.5 text-[12px] font-bold text-amber-800"
                              aria-label={`${badges[badge]} pending return requests`}
                            >
                              {badges[badge]}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default AdminSidebar;
