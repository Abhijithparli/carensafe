import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getTestResetStatus, runTestReset } from "../../services/Admin/systemService";

const SYSTEM_KEY = "admin_system";

export const useGetTestResetStatus = () =>
    useQuery({ queryKey: [SYSTEM_KEY, "reset"], queryFn: getTestResetStatus, staleTime: 60 * 1000 });

// A reset changes almost everything the admin panel shows: refetch it all afterwards
export const useRunTestReset = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: runTestReset,
        onSuccess: () => queryClient.invalidateQueries(),
    });
};
