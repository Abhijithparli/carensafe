import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, m } from "framer-motion";
import { ChevronDown, LogOut } from "lucide-react";
import { accountLinksFor, FOCUS_RING } from "./navConfig";
import UserAvatar from "../../common/UserAvatar";
import { useWalletBalance } from "../../../hooks/Wallet/WalletHooks";
import { formatPaise } from "../../../utils/wallet";

const UserMenu = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();
  const { data: walletBalance } = useWalletBalance();

  const firstName = user?.firstName || "Account";
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "My Account";

  useEffect(() => {
    if (!isOpen) return;
    const handlePointer = (e) => {
      if (!rootRef.current?.contains(e.target)) setIsOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  const close = () => setIsOpen(false);

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={`Account menu for ${firstName}`}
        className={`flex items-center gap-2 h-10 pl-1 pr-2.5 rounded-full hover:bg-lavender transition-colors duration-200 ${FOCUS_RING}`}
      >
        <UserAvatar user={user} className="w-8 h-8 text-[12px]" />
        <span className="hidden xl:inline max-w-[88px] truncate text-[13.5px] font-semibold text-ink">{firstName}</span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`text-ink-faint transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <m.div
            id={menuId}
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-2 w-64 origin-top-right rounded-card glass-solid p-2 z-50"
          >
            <div className="px-3 py-2.5 mb-1 rounded-xl bg-gradient-to-br from-lavender to-brand-50">
              <p className="text-[13.5px] font-bold text-ink truncate">{fullName}</p>
              {user?.email && <p className="text-[12px] text-ink-soft truncate">{user.email}</p>}
            </div>

            <ul>
              {accountLinksFor(user).map(({ label, icon: Icon, to, showsWalletBalance }) => (
                <li key={label}>
                  <Link
                    to={to}
                    onClick={close}
                    className={`flex items-center gap-3 h-10 px-3 rounded-xl text-[13.5px] font-medium text-ink-soft hover:bg-lavender hover:text-ink transition-colors ${FOCUS_RING}`}
                  >
                    <Icon size={16} aria-hidden="true" className="text-iris-600" />
                    <span className="flex-1">{label}</span>
                    {showsWalletBalance && walletBalance !== undefined && (
                      <span className="text-[12px] font-bold text-brand-600">{formatPaise(walletBalance)}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>

            <div role="separator" className="my-1.5 h-px bg-lavender" />

            <button
              type="button"
              onClick={() => {
                close();
                onLogout();
              }}
              className={`flex w-full items-center gap-3 h-10 px-3 rounded-xl text-[13.5px] font-semibold text-rose-500 hover:bg-rose-50 transition-colors ${FOCUS_RING}`}
            >
              <LogOut size={16} aria-hidden="true" />
              Logout
            </button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserMenu;
