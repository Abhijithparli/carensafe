import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// The logged-in member's own network: { me, sponsor, stats, downline, truncated }
export const getMyNetwork = async () => {
    const response = await AxiosInstance.get(API_ROUTES.NETWORK.MINE);
    return response.data;
};
