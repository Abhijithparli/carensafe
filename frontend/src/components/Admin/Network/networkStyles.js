// Shared constants / helpers of the admin network screens

// Tag colours allowed by the API (network.validation.js TAG_COLORS) → full class strings (no dynamic Tailwind names)
export const TAG_STYLES = {
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-100",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
  amber: "bg-amber-50 text-amber-800 border-amber-100",
  rose: "bg-rose-50 text-rose-700 border-rose-100",
  sky: "bg-sky-50 text-sky-700 border-sky-100",
  violet: "bg-violet-50 text-violet-700 border-violet-100",
  pink: "bg-pink-50 text-pink-700 border-pink-100",
};
export const TAG_COLORS = Object.keys(TAG_STYLES);

// Swatch shown in the colour picker
export const TAG_SWATCHES = {
  slate: "bg-slate-400",
  indigo: "bg-indigo-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-400",
  rose: "bg-rose-500",
  sky: "bg-sky-500",
  violet: "bg-violet-500",
  pink: "bg-pink-500",
};

export const memberName = (member) =>
  [member?.firstName, member?.lastName].filter(Boolean).join(" ") || member?.email || "Member";
