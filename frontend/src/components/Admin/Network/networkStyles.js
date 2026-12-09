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

// Short role code for chips: "Area Manager" → "AM", "Distributor" → "DIS"
export const roleCode = (name = "") => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "—";
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words.slice(0, 3).map((word) => word[0]).join("").toUpperCase();
};

export const initials = (member) =>
  ((member?.firstName?.[0] || "") + (member?.lastName?.[0] || "")).toUpperCase() || "?";

// Role colours (same palette as tags) → full class strings for every place a role shows
export const ROLE_STYLES = {
  slate: { bar: "bg-slate-400", chip: "border-slate-200 bg-slate-100 text-slate-700", avatar: "bg-slate-700 text-white", dot: "bg-slate-400", text: "text-slate-600" },
  indigo: { bar: "bg-indigo-500", chip: "border-indigo-100 bg-indigo-50 text-indigo-700", avatar: "bg-indigo-600 text-white", dot: "bg-indigo-500", text: "text-indigo-600" },
  emerald: { bar: "bg-emerald-500", chip: "border-emerald-100 bg-emerald-50 text-emerald-700", avatar: "bg-emerald-600 text-white", dot: "bg-emerald-500", text: "text-emerald-600" },
  amber: { bar: "bg-amber-400", chip: "border-amber-100 bg-amber-50 text-amber-800", avatar: "bg-amber-500 text-white", dot: "bg-amber-400", text: "text-amber-700" },
  rose: { bar: "bg-rose-500", chip: "border-rose-100 bg-rose-50 text-rose-700", avatar: "bg-rose-600 text-white", dot: "bg-rose-500", text: "text-rose-600" },
  sky: { bar: "bg-sky-500", chip: "border-sky-100 bg-sky-50 text-sky-700", avatar: "bg-sky-600 text-white", dot: "bg-sky-500", text: "text-sky-600" },
  violet: { bar: "bg-violet-500", chip: "border-violet-100 bg-violet-50 text-violet-700", avatar: "bg-violet-600 text-white", dot: "bg-violet-500", text: "text-violet-600" },
  pink: { bar: "bg-pink-500", chip: "border-pink-100 bg-pink-50 text-pink-700", avatar: "bg-pink-600 text-white", dot: "bg-pink-500", text: "text-pink-600" },
};
export const roleStyle = (role) => ROLE_STYLES[role?.color] || ROLE_STYLES.slate;
