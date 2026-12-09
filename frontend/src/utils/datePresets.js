// Quick date ranges ("Today", "This week"…) as India-time days (YYYY-MM-DD, both ends inclusive), the format the
// admin list filters take. Weeks start on Monday; the financial year starts on 1 April.

const IST_DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD

// Day arithmetic on UTC dates, so the browser's own time zone never shifts a day
const parse = (iso) => {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};
const iso = (date) => date.toISOString().slice(0, 10);
const addDays = (date, days) => new Date(date.getTime() + days * 86400000);
const ymd = (year, monthIndex, day) => iso(new Date(Date.UTC(year, monthIndex, day)));

export const todayIst = () => IST_DAY.format(new Date());

export const DATE_PRESETS = [
  { value: "", label: "All time" },
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "this_week", label: "This week" },
  { value: "last_week", label: "Last week" },
  { value: "last_7", label: "Last 7 days" },
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "last_30", label: "Last 30 days" },
  { value: "this_fy", label: "This financial year" },
  { value: "this_year", label: "This year" },
  { value: "custom", label: "Custom" },
];

// { from, to } for a preset ("" / "custom" → no range; custom dates are kept by the caller)
export const presetRange = (preset, today = todayIst()) => {
  const now = parse(today);
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const monday = addDays(now, -((now.getUTCDay() + 6) % 7));
  switch (preset) {
    case "today":
      return { from: today, to: today };
    case "yesterday": {
      const day = iso(addDays(now, -1));
      return { from: day, to: day };
    }
    case "this_week":
      return { from: iso(monday), to: today };
    case "last_week":
      return { from: iso(addDays(monday, -7)), to: iso(addDays(monday, -1)) };
    case "last_7":
      return { from: iso(addDays(now, -6)), to: today };
    case "last_30":
      return { from: iso(addDays(now, -29)), to: today };
    case "this_month":
      return { from: ymd(year, month, 1), to: today };
    case "last_month":
      return { from: ymd(year, month - 1, 1), to: ymd(year, month, 0) };
    case "this_fy":
      return { from: ymd(month >= 3 ? year : year - 1, 3, 1), to: today };
    case "this_year":
      return { from: ymd(year, 0, 1), to: today };
    default:
      return { from: "", to: "" };
  }
};

const DAY = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });

// "5 Dec 2026", "1 Dec 2026 – 7 Dec 2026", "From 1 Dec 2026", "Up to 7 Dec 2026"
export const formatDayRange = (from, to) => {
  if (from && to) return from === to ? DAY.format(parse(from)) : `${DAY.format(parse(from))} – ${DAY.format(parse(to))}`;
  if (from) return `From ${DAY.format(parse(from))}`;
  if (to) return `Up to ${DAY.format(parse(to))}`;
  return "";
};
