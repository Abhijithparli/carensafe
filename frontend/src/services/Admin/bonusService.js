import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

const ROUTES = API_ROUTES.ADMIN_BONUS;

// { roles, products: [{ _id, name, isActive, amounts: { roleId: paise } }] }
export const getBonusRules = async () => (await AxiosInstance.get(ROUTES.RULES)).data;

// { productId, amounts: [{ roleId, amount (rupees) }] }
export const saveProductBonusRules = async ({ productId, amounts }) => (await AxiosInstance.put(ROUTES.PRODUCT_RULES(productId), { amounts })).data;

export const getBonusSummary = async () => (await AxiosInstance.get(ROUTES.SUMMARY)).data;

// filters: { page, limit, search, onlyUnpaid }
export const getBonusEarners = async (filters) => (await AxiosInstance.get(ROUTES.EARNERS, { params: filters })).data;

// filters: { page, limit, earnerId, status }
export const getBonusEntries = async (filters) => (await AxiosInstance.get(ROUTES.ENTRIES, { params: filters })).data;

// "Mark as paid": settles the member's whole unpaid bonus. { userId, note }
export const payOutBonus = async ({ userId, note }) => (await AxiosInstance.post(ROUTES.PAYOUT(userId), { note })).data;
