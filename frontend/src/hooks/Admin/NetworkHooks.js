import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    changeMemberRole,
    createNetworkMember,
    createNetworkRole,
    createNetworkTag,
    deleteNetworkRole,
    deletePayoutAccount,
    deleteNetworkTag,
    exportNetworkMembers,
    getNetworkChildren,
    getNetworkMember,
    getNetworkOverview,
    getNetworkRoles,
    getNetworkTags,
    getPayoutAccount,
    moveMember,
    placeCustomer,
    removeMember,
    revealPayoutAccountNumber,
    savePayoutAccount,
    searchNetworkMembers,
    setMemberTags,
    updateNetworkRole,
    updateNetworkTag,
} from "../../services/Admin/networkService";
import { blockUser, unblockUser } from "../../services/AdminService";

// Any network change can move members, counts and role / tag usage: everything under this prefix refetches
const NETWORK_KEY = "admin_network";
const useNetworkMutation = (mutationFn) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [NETWORK_KEY] }),
    });
};

export const useGetNetworkOverview = () =>
    useQuery({ queryKey: [NETWORK_KEY, "overview"], queryFn: getNetworkOverview, staleTime: 30 * 1000 });

export const useGetNetworkRoles = () => useQuery({ queryKey: [NETWORK_KEY, "roles"], queryFn: getNetworkRoles });

export const useGetNetworkTags = () => useQuery({ queryKey: [NETWORK_KEY, "tags"], queryFn: getNetworkTags });

// Children of one node, fetched when the node is expanded (`enabled`)
export const useGetNetworkChildren = (parentId, enabled = true) =>
    useQuery({
        queryKey: [NETWORK_KEY, "children", parentId || "root"],
        queryFn: () => getNetworkChildren(parentId),
        enabled,
    });

// filters: { page, limit, search, roleId, tagId }
export const useSearchNetworkMembers = (filters, enabled = true) =>
    useQuery({
        queryKey: [NETWORK_KEY, "members", filters],
        queryFn: () => searchNetworkMembers(filters),
        placeholderData: keepPreviousData,
        enabled,
    });

// CSV / PDF export of the filtered member list (a mutation: it runs on click, never cached)
export const useExportNetworkMembers = () => useMutation({ mutationFn: exportNetworkMembers });

export const useGetNetworkMember = (userId) =>
    useQuery({ queryKey: [NETWORK_KEY, "member", userId], queryFn: () => getNetworkMember(userId), enabled: Boolean(userId) });

export const useCreateNetworkRole = () => useNetworkMutation(createNetworkRole);
export const useUpdateNetworkRole = () => useNetworkMutation(updateNetworkRole);
export const useDeleteNetworkRole = () => useNetworkMutation(deleteNetworkRole);
export const useCreateNetworkTag = () => useNetworkMutation(createNetworkTag);
export const useUpdateNetworkTag = () => useNetworkMutation(updateNetworkTag);
export const useDeleteNetworkTag = () => useNetworkMutation(deleteNetworkTag);
export const useCreateNetworkMember = () => useNetworkMutation(createNetworkMember);
export const useChangeMemberRole = () => useNetworkMutation(changeMemberRole);
export const useSetMemberTags = () => useNetworkMutation(setMemberTags);
export const useMoveMember = () => useNetworkMutation(moveMember);
export const useRemoveMember = () => useNetworkMutation(removeMember);

// Block / unblock a member's login (the same endpoints as User Management). While blocked they earn no level bonus:
// it goes to the next member above them. Refreshes the network, the user list and the bonus pages.
const useAccountMutation = (mutationFn) => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn,
        onSuccess: () => Promise.all([NETWORK_KEY, "admin_users", "admin_bonus"].map((key) => queryClient.invalidateQueries({ queryKey: [key] }))),
    });
};
export const useBlockMember = () => useAccountMutation(blockUser);
// Assign a customer outside the network to a sponsor (also refreshes the user list's Network column)
export const usePlaceCustomer = () => useAccountMutation(placeCustomer);
export const useUnblockMember = () => useAccountMutation(unblockUser);

// Bank details for payouts (admins only). The full account number is fetched on demand (reveal), never cached.
const payoutAccountKey = (userId) => [NETWORK_KEY, "payout_account", userId];

export const useGetPayoutAccount = (userId) =>
    useQuery({ queryKey: payoutAccountKey(userId), queryFn: () => getPayoutAccount(userId), enabled: Boolean(userId) });

export const useSavePayoutAccount = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: savePayoutAccount,
        onSuccess: (_, { userId }) => queryClient.invalidateQueries({ queryKey: payoutAccountKey(userId) }),
    });
};

export const useDeletePayoutAccount = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deletePayoutAccount,
        onSuccess: (_, userId) => queryClient.invalidateQueries({ queryKey: payoutAccountKey(userId) }),
    });
};

export const useRevealPayoutAccountNumber = () => useMutation({ mutationFn: revealPayoutAccountNumber });
