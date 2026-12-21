import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// Public: { shippingFee, freeShippingMinQty, freeShippingMinAmount } from Admin › Settings (null = that rule is off)
export const getShippingOffer = async () => {
    const response = await AxiosInstance.get(API_ROUTES.STORE.SHIPPING);
    return response.data;
};
