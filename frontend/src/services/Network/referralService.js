import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// Public: { code, referrerFirstName } of an active referral code (404 when it isn't valid)
export const lookupReferral = async (code) => {
    const response = await AxiosInstance.get(API_ROUTES.REFERRALS.LOOKUP(code));
    return response.data;
};
