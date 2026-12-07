import { useEffect, useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";

const BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/30 disabled:opacity-60";

/**
 * "Export" button with a menu of choices; closes on outside click or Escape.
 * options: [{ value, label, description, icon: LucideIcon, iconClass }]; onExport(value) runs the chosen one.
 */
const ExportMenu = ({ options, onExport, busy = false, disabled = false }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (value) => {
    setOpen(false);
    onExport(value);
  };

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((value) => !value)} disabled={busy || disabled} aria-haspopup="menu" aria-expanded={open} className={BUTTON}>
        {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
        {busy ? "Exporting…" : "Export"}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-20 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
          {options.map(({ value, label, description, icon: Icon, iconClass }) => (
            <button
              key={value}
              type="button"
              role="menuitem"
              onClick={() => choose(value)}
              className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              {Icon && <Icon size={18} aria-hidden="true" className={`mt-0.5 flex-shrink-0 ${iconClass || "text-slate-500"}`} />}
              <span>
                <span className="block text-[13.5px] font-semibold text-slate-800">{label}</span>
                {description && <span className="block text-[12px] text-slate-500">{description}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExportMenu;
