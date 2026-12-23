import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getMemberDashboard, getMyDashboard, getMyEarnings, getMyNetwork, setMyReferralCode } from "../../services/Network/networkService";
import { applyReferralCode, getMyReferralStatus, lookupReferral } from "../../services/Network/referralService";

export const useGetMyNetwork = () =>
    useQuery({ queryKey: ["my_network"], queryFn: getMyNetwork, staleTime: 60 * 1000 });

export const useReferralLookup = (code) =>
    useQuery({ queryKey: ["referral", code], queryFn: () => lookupReferral(code), enabled: Boolean(code), retry: false });

export const useGetMyEarnings = (page = 1) =>
    useQuery({ queryKey: ["my_earnings", page], queryFn: () => getMyEarnings(page), staleTime: 30 * 1000 });

export const useGetMyDashboard = (period, enabled = true) =>
    useQuery({ queryKey: ["my_dashboard", period], queryFn: () => getMyDashboard(period), enabled, staleTime: 60 * 1000, placeholderData: keepPreviousData });

export const useMyReferralStatus = (enabled = true) =>
    useQuery({ queryKey: ["my_referral_status"], queryFn: getMyReferralStatus, enabled, staleTime: 5 * 60 * 1000 });

export const useApplyReferralCode = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: applyReferralCode,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my_referral_status"] }),
    });
};

export const useGetMemberDashboard = (userId, period) =>
    useQuery({
        queryKey: ["member_dashboard", userId, period],
        queryFn: () => getMemberDashboard(userId, period),
        enabled: Boolean(userId),
        staleTime: 60 * 1000,
        // Keep the old numbers while switching period, never while switching to another member
        placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === userId ? previous : undefined),
        retry: (failures, error) => error?.response?.status !== 404 && failures < 2,
    });

// Choosing a referral code: refreshes the pages that show it (My Network, member dashboard)
export const useSetMyReferralCode = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: setMyReferralCode,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["my_network"] });
            queryClient.invalidateQueries({ queryKey: ["my_dashboard"] });
        },
    });
};
