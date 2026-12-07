import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    exportBonusEarners,
    exportBonusEntries,
    getBonusEarners,
    getBonusEntries,
    getBonusRules,
    getBonusSummary,
    payOutBonus,
    saveProductBonusRules,
} from "../../services/Admin/bonusService";

const BONUS_KEY = "admin_bonus";

export const useGetBonusRules = () => useQuery({ queryKey: [BONUS_KEY, "rules"], queryFn: getBonusRules });

export const useSaveProductBonusRules = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: saveProductBonusRules,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [BONUS_KEY, "rules"] }),
    });
};

export const useGetBonusSummary = () => useQuery({ queryKey: [BONUS_KEY, "summary"], queryFn: getBonusSummary });

// filters: see getBonusEarners
export const useGetBonusEarners = (filters) =>
    useQuery({ queryKey: [BONUS_KEY, "earners", filters], queryFn: () => getBonusEarners(filters), placeholderData: keepPreviousData });

// Exports are one-off downloads: mutations, so nothing is cached. kind: "earners" | "entries"
export const useExportBonus = () =>
    useMutation({ mutationFn: ({ kind, filters }) => (kind === "entries" ? exportBonusEntries(filters) : exportBonusEarners(filters)) });

// filters: { page, limit, earnerId, status, from, to, dateField }
export const useGetBonusEntries = (filters, enabled = true) =>
    useQuery({ queryKey: [BONUS_KEY, "entries", filters], queryFn: () => getBonusEntries(filters), placeholderData: keepPreviousData, enabled });

// A payout changes the earners, summary, ledger and the member's network details
export const usePayOutBonus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: payOutBonus,
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: [BONUS_KEY] }),
                queryClient.invalidateQueries({ queryKey: ["admin_network"] }),
            ]),
    });
};
