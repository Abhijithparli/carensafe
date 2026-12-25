import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, ChevronRight, ExternalLink, LogOut, Menu, PanelLeft } from "lucide-react";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { activeNavItem } from "./adminNav";

const ICON_BUTTON =
  "h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

const AdminHeader = ({ onOpenMenu, onToggleSidebar, handleLogout }) => {
  const current = activeNavItem(useLocation().pathname);
  const admin = useSelector((state) => state.adminSession?.user);
  const adminName = [admin?.firstName, admin?.lastName].filter(Boolean).join(" ") || "Admin";
  const initial = adminName[0].toUpperCase();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white/90 px-3 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button type="button" onClick={onOpenMenu} aria-label="Open menu" className={`flex lg:hidden ${ICON_BUTTON}`}>
          <Menu size={20} aria-hidden="true" />
        </button>
        <button type="button" onClick={onToggleSidebar} aria-label="Show or hide the menu" className={`-ml-2 hidden lg:flex ${ICON_BUTTON}`}>
          <PanelLeft size={19} aria-hidden="true" />
        </button>
        {current && (
          <p className="flex min-w-0 items-center gap-1.5 text-[14px]">
            <span className="hidden text-slate-400 sm:inline">{current.group}</span>
            <ChevronRight size={14} aria-hidden="true" className="hidden text-slate-300 sm:block" />
            <span className="truncate font-semibold text-slate-700">{current.label}</span>
          </p>
        )}
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <Link
          to={FRONTEND_ROUTES.HOME}
          target="_blank"
          rel="noreferrer"
          className="hidden h-10 items-center gap-2 rounded-xl px-3 text-[13.5px] font-medium text-slate-600 no-underline hover:bg-slate-100 sm:flex"
        >
          View store <ExternalLink size={15} aria-hidden="true" />
        </Link>
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          aria-label="Account menu"
          aria-expanded={isDropdownOpen}
          className="flex h-10 items-center gap-2 rounded-xl px-1.5 hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-[13px] font-bold text-white">{initial}</span>
          <ChevronDown size={14} aria-hidden="true" className="text-slate-500" />
        </button>

        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-slate-100 py-1.5 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-slate-50">
              <p className="text-[13px] font-semibold text-slate-700 truncate">
                {adminName}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {admin?.email}
              </p>
            </div>
            
            <button 
              onClick={handleLogout}
              className="w-full text-left px-4 py-2.5 text-[13px] font-medium text-rose-500 hover:bg-rose-50 flex items-center gap-2 transition-colors bg-transparent border-none cursor-pointer"
            >
              <LogOut size={14} />
              Logout
            </button>
          </div>
        )}
      </div>
      </div>
    </header>
  );
};

export default AdminHeader;
