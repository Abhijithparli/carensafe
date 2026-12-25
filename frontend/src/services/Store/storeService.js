import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// Public: { shippingFee, freeShippingMinQty, freeShippingMinAmount } from Admin › Settings (null = that rule is off)
export const getShippingOffer = async () => {
    const response = await AxiosInstance.get(API_ROUTES.STORE.SHIPPING);
    return response.data;
};

const CONTENT_CACHE = "cns_site_content";

// The sections edited in Admin › Website editor as of this browser's last visit, or undefined
export const readCachedContent = () => {
    try {
        return JSON.parse(localStorage.getItem(CONTENT_CACHE)) || undefined;
    } catch {
        return undefined;
    }
};

export const cacheContent = (content) => {
    try {
        localStorage.setItem(CONTENT_CACHE, JSON.stringify(content));
    } catch {
        // Storage full or blocked: only the head start on the next visit is lost
    }
};

// Public: { "<section key>": value }, edited sections only
export const getSiteContent = async () => {
    const content = (await AxiosInstance.get(API_ROUTES.STORE.CONTENT)).data.data;
    cacheContent(content);
    return content;
};
