import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// The logged-in member's own network: { me, sponsor, stats, downline, truncated }
export const getMyNetwork = async () => {
    const response = await AxiosInstance.get(API_ROUTES.NETWORK.MINE);
    return response.data;
};

// The member's level bonus: { totals: { unpaidPaise, paidPaise, count }, entries (paginated), payouts }
export const getMyEarnings = async (page = 1) => {
    const response = await AxiosInstance.get(API_ROUTES.NETWORK.EARNINGS, { params: { page } });
    return response.data;
};

// Network accounts only: earnings and team for a period ('7d' | '30d' | '90d' | '12m'), compared with the period before
export const getMyDashboard = async (period) => {
    const response = await AxiosInstance.get(API_ROUTES.NETWORK.DASHBOARD, { params: { period } });
    return response.data;
};

// A member of the caller's downline: the same dashboard (no referral link) + viewer: { level, path }. 404 outside it.
export const getMemberDashboard = async (userId, period) => {
    const response = await AxiosInstance.get(API_ROUTES.NETWORK.MEMBER_DASHBOARD(userId), { params: { period } });
    return response.data;
};

// Members who can refer: choose their own referral code; returns the new referral info ({ canRefer, code, ... })
export const setMyReferralCode = async (code) => {
    const response = await AxiosInstance.put(API_ROUTES.NETWORK.REFERRAL_CODE, { code });
    return response.data;
};
