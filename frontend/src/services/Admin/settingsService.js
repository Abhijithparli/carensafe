import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// data: { shippingFee, freeShippingMinQty, freeShippingMinAmount, updatedAt } (rupees; null = free-shipping rule off)
export const getShippingSettings = async () => (await AxiosInstance.get(API_ROUTES.ADMIN_SETTINGS.SHIPPING)).data;

export const updateShippingSettings = async (data) => (await AxiosInstance.put(API_ROUTES.ADMIN_SETTINGS.SHIPPING, data)).data;

export const updateProductShipping = async (id, chargesShipping) =>
    (await AxiosInstance.patch(API_ROUTES.ADMIN_PRODUCTS.UPDATE_SHIPPING(id), { chargesShipping })).data;
