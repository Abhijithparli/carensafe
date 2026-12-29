import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

const ROUTES = API_ROUTES.ADMIN_BONUS;

// { roles, products: [{ _id, name, isActive, amounts: { roleId: paise } }] }
export const getBonusRules = async () => (await AxiosInstance.get(ROUTES.RULES)).data;

// { productId, amounts: [{ roleId, amount (rupees) }] }
export const saveProductBonusRules = async ({ productId, amounts }) => (await AxiosInstance.put(ROUTES.PRODUCT_RULES(productId), { amounts })).data;

export const getBonusSummary = async () => (await AxiosInstance.get(ROUTES.SUMMARY)).data;

// filters: { page, limit, search, roleId, accountStatus, downlineOf, levels, withAnchor, from, to, dateField, onlyUnpaid, sort }
export const getBonusEarners = async (filters) => (await AxiosInstance.get(ROUTES.EARNERS, { params: filters })).data;

// Same filters, no paging: { earners, total, totals, truncated, limit }
export const exportBonusEarners = async (filters) => (await AxiosInstance.get(ROUTES.EARNERS_EXPORT, { params: filters })).data;

// Same filters plus bonusStatus ('credited' | 'paid'): every bonus line, { entries, total, truncated, limit }
export const exportBonusEntries = async (filters) => (await AxiosInstance.get(ROUTES.ENTRIES_EXPORT, { params: filters })).data;

// filters: { page, limit, earnerId, status, from, to, dateField }
export const getBonusEntries = async (filters) => (await AxiosInstance.get(ROUTES.ENTRIES, { params: filters })).data;

// "Mark as paid": settles the member's whole unpaid bonus. { userId, note }
export const payOutBonus = async ({ userId, note }) => (await AxiosInstance.post(ROUTES.PAYOUT(userId), { note })).data;

// Always a new ledger entry. { userId, direction: "add" | "deduct", amount (rupees), note, requestId, orderId? }
export const adjustBonus = async (payload) => (await AxiosInstance.post(ROUTES.ADJUSTMENTS, payload)).data;

// The buyer's upline and one order's level bonus: { inNetwork, buyer, upline, lines, entries, canCalculate }
export const getOrderBonus = async (orderId) => (await AxiosInstance.get(API_ROUTES.ADMIN_ORDERS.BONUS(orderId))).data;

// Pays the lines that never got a bonus: { calculatedLines, paidPaise, unallocatedPaise, bonus }
export const calculateOrderBonus = async (orderId) => (await AxiosInstance.post(API_ROUTES.ADMIN_ORDERS.BONUS_CALCULATE(orderId))).data;
