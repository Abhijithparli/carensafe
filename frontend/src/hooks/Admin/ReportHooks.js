import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { exportSalesReport, getAdminDashboard, getAdminInsights, getSalesReport } from "../../services/Admin/reportService";

export const useGetAdminDashboard = () =>
    useQuery({ queryKey: ["admin_dashboard"], queryFn: getAdminDashboard, staleTime: 60 * 1000 });

// filters: { period, from?, to?, page, limit }
export const useGetSalesReport = (filters, { enabled = true } = {}) =>
    useQuery({
        queryKey: ["admin_sales_report", filters],
        queryFn: () => getSalesReport(filters),
        placeholderData: keepPreviousData,
        enabled,
    });

// Fetched on demand (PDF download), never cached
export const useExportSalesReport = () => useMutation({ mutationFn: exportSalesReport });

// Keeps the previous period on screen while the next one loads
export const useGetAdminInsights = (period) =>
    useQuery({ queryKey: ["admin_insights", period], queryFn: () => getAdminInsights(period), staleTime: 60 * 1000, placeholderData: keepPreviousData });
