import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

const ROUTES = API_ROUTES.ADMIN_NETWORK;

export const getNetworkOverview = async () => (await AxiosInstance.get(ROUTES.OVERVIEW)).data;

// ── Roles ──
export const getNetworkRoles = async () => (await AxiosInstance.get(ROUTES.ROLES)).data;
// { name, rank, description }
export const createNetworkRole = async (data) => (await AxiosInstance.post(ROUTES.ROLES, data)).data;
// { id, ...changes }
export const updateNetworkRole = async ({ id, ...data }) => (await AxiosInstance.patch(ROUTES.ROLE(id), data)).data;
export const deleteNetworkRole = async (id) => (await AxiosInstance.delete(ROUTES.ROLE(id))).data;

// ── Tags ──
export const getNetworkTags = async () => (await AxiosInstance.get(ROUTES.TAGS)).data;
// { name, color }
export const createNetworkTag = async (data) => (await AxiosInstance.post(ROUTES.TAGS, data)).data;
export const updateNetworkTag = async ({ id, ...data }) => (await AxiosInstance.patch(ROUTES.TAG(id), data)).data;
export const deleteNetworkTag = async (id) => (await AxiosInstance.delete(ROUTES.TAG(id))).data;

// ── Members ──
// Direct children of parentId (top-level members without it)
export const getNetworkChildren = async (parentId) =>
    (await AxiosInstance.get(ROUTES.TREE, { params: parentId ? { parentId } : {} })).data;

// filters: { page, limit, search, roleId, tagId }
export const searchNetworkMembers = async (filters) => (await AxiosInstance.get(ROUTES.MEMBERS, { params: filters })).data;

// Every member matching the list filters (no paging): { members, total, truncated, limit }
export const exportNetworkMembers = async (filters) => (await AxiosInstance.get(ROUTES.MEMBERS_EXPORT, { params: filters })).data;

export const getNetworkMember = async (userId) => (await AxiosInstance.get(ROUTES.MEMBER(userId))).data;

// { firstName, lastName, email, phone, password, roleId, parentId, tagIds }
export const createNetworkMember = async (data) => (await AxiosInstance.post(ROUTES.MEMBERS, data)).data;

export const changeMemberRole = async ({ userId, roleId }) => (await AxiosInstance.patch(ROUTES.MEMBER_ROLE(userId), { roleId })).data;

export const setMemberTags = async ({ userId, tagIds }) => (await AxiosInstance.patch(ROUTES.MEMBER_TAGS(userId), { tagIds })).data;

// parentId null: move to the top level
export const moveMember = async ({ userId, parentId }) =>
    (await AxiosInstance.patch(ROUTES.MEMBER_PARENT(userId), { parentId: parentId || null })).data;

// A customer outside the network, placed under `sponsorId` with the referral role (User Management › Assign sponsor)
export const placeCustomer = async ({ userId, sponsorId }) => (await AxiosInstance.post(ROUTES.PLACE_CUSTOMER(userId), { sponsorId })).data;

export const removeMember = async (userId) => (await AxiosInstance.delete(ROUTES.MEMBER(userId))).data;

// Bank details for payouts: { account (account number as last 4 digits only, or null), configured }
export const getPayoutAccount = async (userId) => (await AxiosInstance.get(ROUTES.PAYOUT_ACCOUNT(userId))).data;

// { accountHolderName, accountNumber, confirmAccountNumber, ifsc, bankName, branch }
export const savePayoutAccount = async ({ userId, ...details }) => (await AxiosInstance.put(ROUTES.PAYOUT_ACCOUNT(userId), details)).data;

export const deletePayoutAccount = async (userId) => (await AxiosInstance.delete(ROUTES.PAYOUT_ACCOUNT(userId))).data;

// The full account number (audit-logged): { accountNumber }
export const revealPayoutAccountNumber = async (userId) => (await AxiosInstance.post(ROUTES.PAYOUT_ACCOUNT_REVEAL(userId))).data;
