import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// data: { shippingFee, freeShippingMinQty, freeShippingMinAmount, updatedAt } (rupees; null = free-shipping rule off)
export const getShippingSettings = async () => (await AxiosInstance.get(API_ROUTES.ADMIN_SETTINGS.SHIPPING)).data;

export const updateShippingSettings = async (data) => (await AxiosInstance.put(API_ROUTES.ADMIN_SETTINGS.SHIPPING, data)).data;

// data: { defaultSponsor: member | null, problem: string | null }
export const getNetworkSettings = async () => (await AxiosInstance.get(API_ROUTES.ADMIN_SETTINGS.NETWORK)).data;

export const updateNetworkSettings = async (defaultSponsorId) =>
    (await AxiosInstance.put(API_ROUTES.ADMIN_SETTINGS.NETWORK, { defaultSponsorId: defaultSponsorId || null })).data;

export const updateProductShipping = async (id, chargesShipping) =>
    (await AxiosInstance.patch(API_ROUTES.ADMIN_PRODUCTS.UPDATE_SHIPPING(id), { chargesShipping })).data;
