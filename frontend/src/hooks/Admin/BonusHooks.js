import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    adjustBonus,
    calculateOrderBonus,
    exportBonusEarners,
    exportBonusEntries,
    getBonusEarners,
    getBonusEntries,
    getBonusRules,
    getBonusSummary,
    getOrderBonus,
    payOutBonus,
    saveProductBonusRules,
} from "../../services/Admin/bonusService";

const BONUS_KEY = "admin_bonus";

export const useGetBonusRules = () => useQuery({ queryKey: [BONUS_KEY, "rules"], queryFn: getBonusRules });

export const useSaveProductBonusRules = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: saveProductBonusRules,
        // What an order can still be paid depends on the amounts too
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: [BONUS_KEY, "rules"] }),
                queryClient.invalidateQueries({ queryKey: [BONUS_KEY, "order"] }),
            ]),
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

// The buyer's upline and level bonus of one order (Admin › Order)
export const useGetOrderBonus = (orderId) =>
    useQuery({ queryKey: [BONUS_KEY, "order", orderId], queryFn: () => getOrderBonus(orderId), enabled: Boolean(orderId) });

// Payouts, adjustments and late calculations change the earners, summary, ledger, orders' bonus and members' details
const useBonusLedgerMutation = (mutationFn) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn,
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: [BONUS_KEY] }),
                queryClient.invalidateQueries({ queryKey: ["admin_network"] }),
            ]),
    });
};

export const usePayOutBonus = () => useBonusLedgerMutation(payOutBonus);

// Payload: see adjustBonus
export const useAdjustBonus = () => useBonusLedgerMutation(adjustBonus);

// Order id
export const useCalculateOrderBonus = () => useBonusLedgerMutation(calculateOrderBonus);
