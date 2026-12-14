import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getShippingSettings, updateProductShipping, updateShippingSettings } from "../../services/Admin/settingsService";

const SHIPPING_KEY = ["admin_settings", "shipping"];

export const useGetShippingSettings = () => useQuery({ queryKey: SHIPPING_KEY, queryFn: getShippingSettings });

export const useUpdateShippingSettings = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateShippingSettings,
        onSuccess: (response) => {
            queryClient.setQueryData(SHIPPING_KEY, response);
            queryClient.invalidateQueries({ queryKey: ["admin_audit"] });
        },
    });
};

// Turns the shipping fee on / off for one product
export const useUpdateProductShipping = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, chargesShipping }) => updateProductShipping(id, chargesShipping),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["admin_products"] });
            queryClient.invalidateQueries({ queryKey: ["admin_audit"] });
        },
    });
};
