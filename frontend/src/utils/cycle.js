// Period calculator maths. Dates are plain local days ("YYYY-MM-DD" from <input type="date">); nothing leaves the browser.
const LUTEAL_DAYS = 14; // ovulation is about 14 days before the next period

export const CYCLE_MIN = 21;
export const CYCLE_MAX = 45;

const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const parseDay = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

// Today as "YYYY-MM-DD" in the visitor's own timezone
export const todayInput = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

/** Next period that hasn't passed yet, with that cycle's ovulation day and fertile window (5 days before to 1 day after). */
export const predictCycle = (lastPeriod, cycleLength, now = new Date()) => {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let nextPeriod = addDays(parseDay(lastPeriod), cycleLength);
  while (nextPeriod < today) nextPeriod = addDays(nextPeriod, cycleLength);
  const ovulation = addDays(nextPeriod, -LUTEAL_DAYS);
  return { nextPeriod, ovulation, fertileStart: addDays(ovulation, -5), fertileEnd: addDays(ovulation, 1) };
};
