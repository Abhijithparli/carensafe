import { AxiosInstance } from "../../api/axios";
import { API_ROUTES } from "../../constants/apiRoutes";

// { enabled, database, adminEmails, counts, confirmation } (only { enabled: false } when the API has it turned off)
export const getTestResetStatus = async () => (await AxiosInstance.get(API_ROUTES.ADMIN_SYSTEM.RESET)).data;

// confirmation: the word the API asks for ("RESET")
export const runTestReset = async (confirmation) => (await AxiosInstance.post(API_ROUTES.ADMIN_SYSTEM.RESET, { confirmation })).data;
