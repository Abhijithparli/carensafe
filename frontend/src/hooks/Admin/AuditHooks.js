import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAuditLog, getAuditOptions } from "../../services/Admin/auditService";

const AUDIT_KEY = "admin_audit";

// filters: see getAuditLog
export const useGetAuditLog = (filters) =>
    useQuery({ queryKey: [AUDIT_KEY, "list", filters], queryFn: () => getAuditLog(filters), placeholderData: keepPreviousData });

export const useGetAuditOptions = () => useQuery({ queryKey: [AUDIT_KEY, "options"], queryFn: getAuditOptions, staleTime: 60 * 1000 });
