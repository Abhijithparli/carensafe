import { useQuery } from "@tanstack/react-query";
import { getShippingOffer } from "../../services/Store/storeService";

export const useShippingOffer = () =>
    useQuery({ queryKey: ["shipping_offer"], queryFn: getShippingOffer, staleTime: 5 * 60 * 1000 });

// The offer itself ({ shippingFee, freeShippingMinQty, freeShippingMinAmount }), undefined while loading or on errors
export const useShippingOfferData = () => useShippingOffer().data?.data;
