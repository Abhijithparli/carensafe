// Admin theme classes shared by every admin page and form (full strings, no dynamic Tailwind names)
export const ADMIN_CARD = "bg-white rounded-2xl border border-slate-200/70 shadow-[0_1px_2px_rgba(15,23,42,0.04)]";
export const ADMIN_INPUT =
  "w-full h-11 rounded-xl border border-slate-300/80 bg-white px-3.5 text-[14px] text-slate-900 placeholder:text-slate-400 hover:border-slate-400/80 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 aria-invalid:border-rose-400 aria-invalid:focus:ring-rose-500/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 transition-colors";
export const ADMIN_LABEL = "text-[13px] font-semibold text-slate-700";
export const ADMIN_PRIMARY_BUTTON =
  "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-indigo-600 px-5 text-[14px] font-semibold text-white no-underline shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30";
export const ADMIN_SECONDARY_BUTTON =
  "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-5 text-[14px] font-semibold text-slate-700 no-underline hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20";
export const ADMIN_DANGER_BUTTON =
  "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-rose-600 px-5 text-[14px] font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/30";
