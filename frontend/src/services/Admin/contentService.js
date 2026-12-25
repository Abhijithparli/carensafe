import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// data: [{ key: "home.hero", value, updatedAt }], edited sections only
export const getEditedContent = async () => (await AxiosInstance.get(API_ROUTES.ADMIN_CONTENT.LIST)).data;

export const saveContent = async ({ key, value }) => (await AxiosInstance.put(API_ROUTES.ADMIN_CONTENT.SECTION(key), { value })).data;

export const resetContent = async (key) => (await AxiosInstance.delete(API_ROUTES.ADMIN_CONTENT.SECTION(key))).data;

// data: { url }
export const uploadContentImage = async (file) => {
    const form = new FormData();
    form.append("image", file);
    return (await AxiosInstance.post(API_ROUTES.ADMIN_CONTENT.IMAGE, form)).data;
};
