import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// details: { firstName, lastName, phone, email } → data: the user (safe fields)
export const updateUser = async ({ userId, details }) => (await AxiosInstance.patch(API_ROUTES.ADMIN_USERS.UPDATE(userId), details)).data;

// The user is logged out on every device
export const setUserPassword = async ({ userId, password }) =>
    (await AxiosInstance.put(API_ROUTES.ADMIN_USERS.SET_PASSWORD(userId), { password })).data;
