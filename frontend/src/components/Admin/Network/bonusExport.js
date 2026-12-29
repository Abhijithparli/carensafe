import { datedFileName, downloadCsv } from "../../../utils/csv";
import { memberName } from "./networkStyles";

// CSV downloads for Admin › Bonus payouts. Amounts are plain rupee numbers (no ₹, no thousands separators) so
// spreadsheets can sum them; dates are India time, "YYYY-MM-DD HH:mm", so they sort as text too.

const STAMP = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const stamp = (value) => {
  if (!value) return "";
  const parts = Object.fromEntries(STAMP.formatToParts(new Date(value)).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
};
const rupees = (paise) => ((paise || 0) / 100).toFixed(2);
const STATUS = { credited: "Unpaid", paid: "Paid" };

// One row per member. inPeriod: a date range is active, so the amounts cover that period only
export const downloadBonusEarnersCsv = (payload, { inPeriod = false } = {}) => {
  const suffix = inPeriod ? " in period" : "";
  downloadCsv(datedFileName("bonus-earners", "csv"), [
    ["Name", (e) => memberName(e)],
    ["Email", (e) => e.email || ""],
    ["Phone", (e) => e.phone || ""],
    ["Role", (e) => e.role?.name || "Left the network"],
    ["Sponsor", (e) => (e.sponsor ? memberName(e.sponsor) : "")],
    ["Login", (e) => (e.isBlocked ? "Blocked" : "Active")],
    [`Bonuses${suffix}`, (e) => e.bonusCount ?? 0],
    [`Earned${suffix} (₹)`, (e) => rupees(e.earnedPaise)],
    [`Unpaid${suffix} (₹)`, (e) => rupees(e.unpaidPaise)],
    [`Paid out${suffix} (₹)`, (e) => rupees(e.paidPaise)],
    ["Total owed now (₹)", (e) => rupees(e.owedPaise)],
    ["Last bonus", (e) => stamp(e.lastBonusAt)],
  ], payload.earners);
};

// One row per ledger line: an order item paying one member, or a manual adjustment (negative = deducted)
export const downloadBonusEntriesCsv = (payload) => {
  downloadCsv(datedFileName("bonus-entries", "csv"), [
    ["Earned on", (b) => stamp(b.createdAt)],
    ["Type", (b) => (b.kind === "adjustment" ? "Adjustment" : "Level bonus")],
    ["Order", (b) => b.orderNumber || ""],
    ["Product", (b) => b.productName || ""],
    ["Quantity", (b) => b.quantity ?? ""],
    ["Bought by", (b) => (b.buyer ? memberName(b.buyer) : "")],
    ["Member", (b) => memberName(b.earner)],
    ["Email", (b) => b.earner?.email || ""],
    ["Phone", (b) => b.earner?.phone || ""],
    ["Role when earned", (b) => b.roleName || ""],
    ["Role now", (b) => b.currentRoleName || "Left the network"],
    ["Own amount (₹)", (b) => rupees(b.ownPaise)],
    ["Compressed from below (₹)", (b) => rupees(b.compressedPaise)],
    ["Amount (₹)", (b) => rupees(b.amountPaise)],
    ["Reason", (b) => b.note || ""],
    ["Status", (b) => STATUS[b.status] || b.status],
    ["Paid on", (b) => stamp(b.paidAt)],
    ["Payout ID", (b) => b.payoutId || ""],
  ], payload.entries);
};
