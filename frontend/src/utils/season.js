// Christmas theme: on from 1 December to 6 January (the visitor's own date), off the rest of the year.
// VITE_SEASONAL_THEME=christmas forces it on (to preview), =off forces it off.
const FORCED = import.meta.env.VITE_SEASONAL_THEME;

export const isChristmasSeason = (date = new Date()) => {
  if (FORCED === "christmas") return true;
  if (FORCED === "off") return false;
  const month = date.getMonth(); // 0 = January
  return month === 11 || (month === 0 && date.getDate() <= 6);
};

// Decided once per page load, so the theme doesn't flicker on or off while someone is shopping
export const CHRISTMAS = isChristmasSeason();
