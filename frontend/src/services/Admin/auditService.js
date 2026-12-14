import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// filters: { page, limit, search, action, adminId, targetType, targetId, from, to } (empty values are left out)
export const getAuditLog = async (filters) => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== "" && value !== undefined && value !== null));
    return (await AxiosInstance.get(API_ROUTES.ADMIN_AUDIT.LIST, { params })).data;
};

// data: { actions: [{ action, label }], admins: [{ adminId, adminName, adminEmail }] }
export const getAuditOptions = async () => (await AxiosInstance.get(API_ROUTES.ADMIN_AUDIT.OPTIONS)).data;
