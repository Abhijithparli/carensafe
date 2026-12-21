import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// Public: { code, referrerFirstName } of an active referral code (404 when it isn't valid)
export const lookupReferral = async (code) => {
    const response = await AxiosInstance.get(API_ROUTES.REFERRALS.LOOKUP(code));
    return response.data;
};

// Signed in: { canApply, referred, referrerFirstName } (can this customer still add a referral code?)
export const getMyReferralStatus = async () => {
    const response = await AxiosInstance.get(API_ROUTES.REFERRALS.MY_STATUS);
    return response.data;
};

// Signed in: adds a referral code to the account (once) → { referrerFirstName }
export const applyReferralCode = async (code) => {
    const response = await AxiosInstance.post(API_ROUTES.REFERRALS.APPLY, { code });
    return response.data;
};
