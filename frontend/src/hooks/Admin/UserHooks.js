import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setUserPassword, updateUser } from "../../services/Admin/userService";

// Lists and panels that show user details, plus the audit log (every change is recorded there)
const AFFECTED_KEYS = ["admin_users", "admin_network", "admin_audit"];

const useInvalidateAffected = () => {
    const queryClient = useQueryClient();
    return () => Promise.all(AFFECTED_KEYS.map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
};

// { userId, details: { firstName, lastName, phone, email } }
export const useUpdateUser = () => {
    const invalidate = useInvalidateAffected();
    return useMutation({ mutationFn: updateUser, onSuccess: invalidate });
};

// { userId, password }
export const useSetUserPassword = () => {
    const invalidate = useInvalidateAffected();
    return useMutation({ mutationFn: setUserPassword, onSuccess: invalidate });
};
