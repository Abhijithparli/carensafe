import { useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { m } from "framer-motion";
import { LogOut, X } from "lucide-react";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import {
  NAV_LINKS,
  accountLinksFor,
  INFO_LINKS,
  BRAND_GRADIENT,
  FOCUS_RING,
  resolveNavPath,
} from "./navConfig";
import { SITE } from "../../../content/site";
import { useContent } from "../../../hooks/common/useContent";
import UserAvatar from "../../common/UserAvatar";
import { useWalletBalance } from "../../../hooks/Wallet/WalletHooks";
import { formatPaise } from "../../../utils/wallet";

// The rest of the menu on phones and tablets, sliding up from the tabs (TabBar).
// Help links, minus the pages Explore already lists (Contact)
const MENU_INFO_LINKS = INFO_LINKS.filter((info) => !NAV_LINKS.some((link) => link.to === info.to));

const SectionTitle = ({ children }) => (
  <p className="px-3 mb-1.5 text-[10.5px] font-bold uppercase tracking-widest text-ink-faint">{children}</p>
);

const MenuSheet = ({ id, isLoggedIn, user, onClose, onLogout }) => {
  const names = useContent(SITE, "menu");
  const { data: walletBalance } = useWalletBalance();
  const closeButtonRef = useRef(null);

  // Lock body scroll, move focus into the sheet, close on Escape, restore focus on close
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "My Account";
  const linkClass = `flex items-center gap-3 h-11 px-3 rounded-xl text-[14.5px] transition-colors ${FOCUS_RING}`;

  return (
    <>
      <m.div
        aria-hidden="true"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[150] bg-plum-800/30 backdrop-blur-[3px] xl:hidden"
      />

      <m.aside
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        initial={{ y: "105%" }}
        animate={{ y: 0 }}
        exit={{ y: "105%" }}
        transition={{ type: "spring", stiffness: 320, damping: 36 }}
        className="fixed inset-x-0 bottom-0 z-[160] mx-auto flex max-h-[86dvh] max-w-[34rem] flex-col overflow-hidden rounded-t-[28px] glass-solid xl:hidden"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pl-6 pr-4">
          <h2 className="font-display text-xl text-ink">Menu</h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full text-ink-soft hover:text-brand-600 hover:bg-brand-50 transition-colors ${FOCUS_RING}`}
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 py-5">
          {isLoggedIn && (
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-br from-lavender to-brand-50 border border-line">
              <UserAvatar user={user} className="w-11 h-11 text-[14px]" />
              <div className="min-w-0">
                <p className="text-[14.5px] font-bold text-ink truncate">{fullName}</p>
                {user?.email && <p className="text-[12px] text-ink-soft truncate">{user.email}</p>}
              </div>
            </div>
          )}

          <nav aria-label="Mobile">
            <SectionTitle>Explore</SectionTitle>
            <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
              {NAV_LINKS.map((link) => (
                <li key={link.name}>
                  <NavLink
                    to={resolveNavPath(link, isLoggedIn)}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `${linkClass} ${
                        isActive
                          ? "bg-white text-brand-600 font-semibold shadow-sm border border-line"
                          : "text-ink-soft font-medium hover:bg-white hover:text-iris-600"
                      }`
                    }
                  >
                    {names[link.name]}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {isLoggedIn && (
            <div>
              <SectionTitle>My Account</SectionTitle>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                {accountLinksFor(user).map(({ label, icon: Icon, to, showsWalletBalance }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      onClick={onClose}
                      className={`${linkClass} font-medium text-ink-soft hover:bg-white hover:text-ink`}
                    >
                      <Icon size={17} aria-hidden="true" className="text-iris-600" />
                      <span className="flex-1">{label}</span>
                      {showsWalletBalance && walletBalance !== undefined && (
                      <span className="text-[13px] font-bold text-brand-600">{formatPaise(walletBalance)}</span>
                    )}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {MENU_INFO_LINKS.length > 0 && (
            <nav aria-label="Info">
              <SectionTitle>Info</SectionTitle>
              <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                {MENU_INFO_LINKS.map(({ label, icon: Icon, to }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      onClick={onClose}
                      className={`${linkClass} font-medium text-ink-soft hover:bg-white hover:text-ink`}
                    >
                      <Icon size={17} aria-hidden="true" className="text-iris-600" />
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        {/* Bottom bar: Logout for members, Login / Sign Up for guests */}
        <div className="border-t border-line p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {isLoggedIn ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className={`flex w-full items-center justify-center gap-2 h-11 rounded-full text-[14px] font-semibold text-rose-500 bg-rose-50 hover:bg-rose-100 transition-colors ${FOCUS_RING}`}
            >
              <LogOut size={16} aria-hidden="true" />
              Logout
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to={FRONTEND_ROUTES.LOGIN}
                onClick={onClose}
                className={`flex items-center justify-center h-11 rounded-btn border border-line bg-white text-[14px] font-semibold text-ink hover:border-brand-500 hover:text-brand-600 transition-colors ${FOCUS_RING}`}
              >
                Sign In
              </Link>
              <Link
                to={FRONTEND_ROUTES.SIGNUP}
                onClick={onClose}
                className={`flex items-center justify-center h-11 rounded-btn text-[14px] font-semibold text-white ${BRAND_GRADIENT} shadow-[0_4px_14px_rgba(233,79,155,0.25)] ${FOCUS_RING}`}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </m.aside>
    </>
  );
};

export default MenuSheet;
