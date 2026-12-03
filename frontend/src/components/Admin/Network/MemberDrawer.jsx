import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";
import { X } from "lucide-react";
import MemberDetailPanel from "./MemberDetailPanel";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const DrawerPanel = ({ userId, onClose, onSelect, onRemoved, onAddUnder, onShowDownline }) => {
  const panelRef = useRef(null);

  // Focus the close button, give focus back to the clicked node on close
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    panelRef.current?.querySelector("[data-drawer-close]")?.focus();
    return () => previouslyFocused?.focus?.();
  }, []);

  // Esc closes; Tab stays inside the drawer
  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    const focusable = [...panelRef.current.querySelectorAll(FOCUSABLE)];
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <m.div
        aria-hidden="true"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-slate-900/10"
      />
      <m.aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Member details"
        onKeyDown={handleKeyDown}
        initial={{ x: 32, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 32, opacity: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="relative m-2 flex h-[calc(100%-1rem)] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_60px_-12px_rgba(15,23,42,0.35)] sm:m-3 sm:h-[calc(100%-1.5rem)]"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-[15px] font-semibold text-slate-900">Member details</h2>
          <button
            type="button"
            data-drawer-close
            onClick={onClose}
            aria-label="Close details"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <MemberDetailPanel userId={userId} onSelect={onSelect} onRemoved={onRemoved} onAddUnder={onAddUnder} onShowDownline={onShowDownline} />
        </div>
      </m.aside>
    </div>
  );
};

/**
 * Slide-over with one member's details and actions, opened by clicking a tree node. Controlled: open while
 * `userId` is set; Esc, the backdrop and X call onClose.
 */
const MemberDrawer = ({ userId, onClose, onSelect, onRemoved, onAddUnder, onShowDownline }) =>
  createPortal(
    <LazyMotion features={domAnimation} strict>
      <AnimatePresence>
        {userId && (
          <DrawerPanel key="member-drawer" userId={userId} onClose={onClose} onSelect={onSelect} onRemoved={onRemoved} onAddUnder={onAddUnder} onShowDownline={onShowDownline} />
        )}
      </AnimatePresence>
    </LazyMotion>,
    document.body
  );

export default MemberDrawer;
