import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Eye, LogOut } from "lucide-react";
import { useEndImpersonation } from "../../hooks/Admin/ImpersonationHooks";

const minutesLeft = (expiresAt) => Math.max(0, Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 60000));

/**
 * Shown on every page while an admin views the site as a customer ("View as customer"): who, that it's view only,
 * the minutes left, and Exit. Ends the session itself when the token expires. Sits above the mobile bottom nav.
 */
const ImpersonationBanner = () => {
  const impersonation = useSelector((state) => state.token?.impersonation);
  const endImpersonation = useEndImpersonation();
  const [left, setLeft] = useState(() => (impersonation ? minutesLeft(impersonation.expiresAt) : 0));

  useEffect(() => {
    if (!impersonation) return undefined;
    const tick = () => {
      const remaining = minutesLeft(impersonation.expiresAt);
      setLeft(remaining);
      if (remaining === 0) endImpersonation();
    };
    tick();
    const timer = window.setInterval(tick, 15000);
    return () => window.clearInterval(timer);
  }, [impersonation, endImpersonation]);

  if (!impersonation) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-[calc(6rem+var(--tab-bar))] z-[150] mx-auto flex max-w-[560px] items-center gap-3 rounded-2xl border border-amber-300 bg-slate-900 px-4 py-2.5 text-white shadow-[0_12px_32px_-12px_rgba(15,23,42,0.6)] lg:inset-x-auto lg:bottom-[calc(1.5rem+var(--tab-bar))] lg:left-6 lg:mx-0"
    >
      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-amber-400 text-ink">
        <Eye size={16} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-bold">Viewing as {impersonation.name}</p>
        <p className="truncate text-[11.5px] text-slate-300">
          View only · {left} {left === 1 ? "minute" : "minutes"} left
        </p>
      </div>
      <button
        type="button"
        onClick={() => endImpersonation()}
        className="inline-flex h-9 flex-shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 text-[13px] font-bold text-ink transition-colors hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
      >
        <LogOut size={14} aria-hidden="true" /> Exit
      </button>
    </div>
  );
};

export default ImpersonationBanner;
