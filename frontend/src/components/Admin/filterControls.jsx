import { ChevronDown, X } from "lucide-react";

// Filter controls shared by the admin list pages (network members, bonus payouts)

export const LIGHT_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[13.5px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/30 disabled:opacity-60";
export const FIELD =
  "h-10 rounded-xl border border-slate-200 bg-white text-[13.5px] text-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400";
export const FIELD_LABEL = "text-[12px] font-semibold text-slate-600";

// Compact select for a toolbar (screen-reader label only)
export const Select = ({ label, value, onChange, children }) => (
  <label className="relative">
    <span className="sr-only">{label}</span>
    <select value={value} onChange={(e) => onChange(e.target.value)} className={`${FIELD} cursor-pointer appearance-none bg-slate-50 pl-3.5 pr-9 font-medium`}>
      {children}
    </select>
    <ChevronDown size={15} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
  </label>
);

// Filter-panel select with a visible label
export const FilterSelect = ({ label, value, onChange, disabled, children }) => (
  <label className="flex flex-col gap-1.5">
    <span className={FIELD_LABEL}>{label}</span>
    <span className="relative">
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className={`${FIELD} w-full cursor-pointer appearance-none pl-3.5 pr-9`}>
        {children}
      </select>
      <ChevronDown size={15} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
    </span>
  </label>
);

export const DateField = ({ label, value, onChange, min, max }) => (
  <label className="flex flex-col gap-1.5">
    <span className={FIELD_LABEL}>{label}</span>
    <input type="date" value={value} min={min} max={max} onChange={(e) => onChange(e.target.value)} className={`${FIELD} w-full px-3`} />
  </label>
);

// Active filters as removable chips. chips: [{ key, label, clear }]; "Clear all" shows from two chips on.
export const FilterChips = ({ chips, onClearAll }) => (
  <>
    {chips.map((chip) => (
      <span key={chip.key} className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white py-0.5 pl-2.5 pr-1 text-[12.5px] font-medium text-slate-700">
        {chip.label}
        <button
          type="button"
          onClick={chip.clear}
          aria-label={`Remove filter: ${chip.label}`}
          className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
        >
          <X size={12} aria-hidden="true" />
        </button>
      </span>
    ))}
    {chips.length > 1 && (
      <button type="button" onClick={onClearAll} className="text-[12.5px] font-semibold text-slate-500 underline underline-offset-4 hover:text-slate-800">
        Clear all
      </button>
    )}
  </>
);
