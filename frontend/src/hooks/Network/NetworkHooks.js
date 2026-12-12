import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getMyDashboard, getMyEarnings, getMyNetwork } from "../../services/Network/networkService";
import { lookupReferral } from "../../services/Network/referralService";

export const useGetMyNetwork = () =>
    useQuery({ queryKey: ["my_network"], queryFn: getMyNetwork, staleTime: 60 * 1000 });

export const useReferralLookup = (code) =>
    useQuery({ queryKey: ["referral", code], queryFn: () => lookupReferral(code), enabled: Boolean(code), retry: false });

export const useGetMyEarnings = (page = 1) =>
    useQuery({ queryKey: ["my_earnings", page], queryFn: () => getMyEarnings(page), staleTime: 30 * 1000 });

export const useGetMyDashboard = (period, enabled = true) =>
    useQuery({ queryKey: ["my_dashboard", period], queryFn: () => getMyDashboard(period), enabled, staleTime: 60 * 1000, placeholderData: keepPreviousData });
