import { createElement, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
    addCartItem,
    clearCart,
    getCart,
    getCartCount,
    getCartRecommendations,
    getGuestCartPreview,
    getGuestCartRecommendations,
    mergeGuestCart,
    moveCartItemToWishlist,
    removeCartItem,
    updateCartItem,
} from "../../services/Cart/cartService";
import {
    addToGuestCart,
    clearGuestCart,
    getGuestCart,
    guestCartCount,
    markGuestMergeFailed,
    removeFromGuestCart,
    setGuestCartQuantity,
    useGuestCart,
    useGuestMergeFailedFor,
} from "../../utils/guestCart";
import { moveWishlistItemToCart } from "../../services/Wishlist/wishlistService";
import { useRequireAuth } from "../Auth/useRequireAuth";
import { getErrorMessage } from "../../utils/errorMessage";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import CartActionToast from "../../components/Cart/CartActionToast";

const COUNT_STALE_TIME = 60 * 1000;
const UPDATE_ITEM_KEY = ["update_cart_item"];

// Keys carry the user id (like the wishlist), so another account on this browser never sees a cached cart.
// Every cart mutation invalidates the three prefixes.
const cartKey = (userId) => ["cart", userId];
const cartCountKey = (userId) => ["cart_count", userId];
const cartRecommendationsKey = (userId) => ["cart_recommendations", userId];
// Guests (not logged in): the cart lives in the browser (utils/guestCart.js); the server builds the page from its lines
const guestCartKey = (lines) => ["guest_cart", lines];
const guestRecommendationsKey = (lines) => ["guest_cart_recommendations", lines];
const CART_PREFIXES = [["cart"], ["cart_count"], ["cart_recommendations"]];
const WISHLIST_PREFIXES = [["wishlist"], ["wishlist_ids"]];

/**
 * guestLines: the browser's guest cart. waitingForMerge: just logged in with a guest cart that useGuestCartMerge is
 * still adding to the account (the account cart loads once it's done, so checkout never sees it half merged).
 * Admins viewing as a customer never merge (view only).
 */
const useCartSession = () => {
    const isLoggedIn = useSelector((s) => Boolean(s.token.accessToken));
    const userId = useSelector((s) => s.auth.user?.id);
    const impersonated = useSelector((s) => Boolean(s.auth.user?.impersonated));
    const guestLines = useGuestCart();
    const mergeFailedFor = useGuestMergeFailedFor();
    const waitingForMerge = isLoggedIn && !impersonated && guestLines.length > 0 && mergeFailedFor !== userId;
    return { isLoggedIn, userId, impersonated, guestLines, waitingForMerge };
};

// Guest cart refusals (limits) carry their own text; API errors go through getErrorMessage
const errorMessage = (error) =>
    error?.isGuestCartError ? error.message : getErrorMessage(error, "Couldn't update your cart. Please try again.");

// Guest edits: the cached page for the new lines starts from the old one with `change` applied (like the
// account cart's optimistic updates); the server's answer for the new lines replaces it right after
const useEditGuestCart = () => {
    const queryClient = useQueryClient();
    return (edit, change) => {
        const previous = queryClient.getQueryData(guestCartKey(getGuestCart()));
        edit();
        if (previous) queryClient.setQueryData(guestCartKey(getGuestCart()), change(previous));
        return null;
    };
};

// Cached cart without one line, or with a new quantity for it (the server's answer replaces it right after)
const withoutLine = (cart, itemId) =>
    cart && { ...cart, data: { ...cart.data, items: cart.data.items.filter((item) => item.itemId !== itemId) } };

const withQuantity = (cart, itemId, quantity) =>
    cart && {
        ...cart,
        data: {
            ...cart.data,
            items: cart.data.items.map((item) =>
                item.itemId === itemId ? { ...item, quantity, lineTotal: item.price * quantity } : item
            ),
        },
    };

const useInvalidate = (prefixes) => {
    const queryClient = useQueryClient();
    return () => Promise.all(prefixes.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
};

// Header badge straight away, before the refetch
const useSetCount = () => {
    const queryClient = useQueryClient();
    const { userId } = useCartSession();
    return (count) => queryClient.setQueryData(cartCountKey(userId), (old) => old && { ...old, data: { count } });
};

// Mutations that answer with the whole cart ({ items, summary }) show it straight away
const useSetCart = () => {
    const queryClient = useQueryClient();
    const { userId } = useCartSession();
    const setCount = useSetCount();
    return (response) => {
        queryClient.setQueryData(cartKey(userId), response);
        setCount(response.data.summary.totalQuantity);
    };
};

// Line removed from the cache at once; restored if the server says no
const useOptimisticRemove = () => {
    const queryClient = useQueryClient();
    const { userId } = useCartSession();
    return {
        onMutate: async (itemId) => {
            await queryClient.cancelQueries({ queryKey: cartKey(userId) });
            const previous = queryClient.getQueryData(cartKey(userId));
            queryClient.setQueryData(cartKey(userId), (cart) => withoutLine(cart, itemId));
            return { previous };
        },
        onError: (error, itemId, context) => {
            if (context?.previous) queryClient.setQueryData(cartKey(userId), context.previous);
            toast.error(errorMessage(error), { id: `cart-error-${itemId}` });
        },
    };
};

// { items, summary }: the account's cart, or the guest's (built by the server from the browser's lines)
export const useGetCart = () => {
    const { isLoggedIn, userId, guestLines, waitingForMerge } = useCartSession();
    const account = useQuery({ queryKey: cartKey(userId), queryFn: getCart, enabled: isLoggedIn && !waitingForMerge });
    const guest = useQuery({
        queryKey: guestCartKey(guestLines),
        queryFn: () => getGuestCartPreview(guestLines),
        enabled: !isLoggedIn,
        placeholderData: keepPreviousData,
    });
    if (!isLoggedIn) return guest;
    return waitingForMerge ? { ...account, isLoading: true } : account;
};

// Units in the cart, for the header badge. Guests: counted from the browser's cart, no request.
export const useCartCount = () => {
    const { isLoggedIn, userId, guestLines, waitingForMerge } = useCartSession();
    const account = useQuery({
        queryKey: cartCountKey(userId),
        queryFn: getCartCount,
        enabled: isLoggedIn && !waitingForMerge,
        staleTime: COUNT_STALE_TIME,
        select: (response) => response.data.count,
    });
    return isLoggedIn ? account : { ...account, data: guestCartCount(guestLines) };
};

// Product cards for "You May Also Like"
export const useCartRecommendations = () => {
    const { isLoggedIn, userId, guestLines, waitingForMerge } = useCartSession();
    const account = useQuery({
        queryKey: cartRecommendationsKey(userId),
        queryFn: getCartRecommendations,
        enabled: isLoggedIn && !waitingForMerge,
    });
    const guest = useQuery({
        queryKey: guestRecommendationsKey(guestLines),
        queryFn: () => getGuestCartRecommendations(guestLines),
        enabled: !isLoggedIn,
        placeholderData: keepPreviousData,
    });
    return isLoggedIn ? account : guest;
};

// item: { productId, variantId, quantity? }. Guests: added to the browser's cart.
export const useAddToCart = () => {
    const { isLoggedIn } = useCartSession();
    const setCount = useSetCount();
    const invalidateCart = useInvalidate(CART_PREFIXES);
    return useMutation({
        mutationFn: async (item) => (isLoggedIn ? addCartItem(item) : { data: { count: addToGuestCart(item) } }),
        onSuccess: (response) => setCount(response.data.count),
        onError: (error, { variantId }) => toast.error(errorMessage(error), { id: `cart-error-${variantId}` }),
        onSettled: invalidateCart,
    });
};

// { itemId, quantity }: the new quantity shows at once and rolls back on error. With several updates in flight,
// only the last one to finish writes the server's cart, so an older answer never overwrites a newer click.
export const useUpdateCartItem = () => {
    const queryClient = useQueryClient();
    const { isLoggedIn, userId } = useCartSession();
    const editGuestCart = useEditGuestCart();
    const setCart = useSetCart();
    const invalidateCart = useInvalidate(CART_PREFIXES);
    const isLastUpdate = () => queryClient.isMutating({ mutationKey: UPDATE_ITEM_KEY }) === 1;

    return useMutation({
        mutationKey: UPDATE_ITEM_KEY,
        mutationFn: async ({ itemId, quantity }) =>
            isLoggedIn
                ? updateCartItem({ itemId, quantity })
                : editGuestCart(() => setGuestCartQuantity(itemId, quantity), (cart) => withQuantity(cart, itemId, quantity)),
        onMutate: async ({ itemId, quantity }) => {
            await queryClient.cancelQueries({ queryKey: cartKey(userId) });
            const previous = queryClient.getQueryData(cartKey(userId));
            queryClient.setQueryData(cartKey(userId), (cart) => withQuantity(cart, itemId, quantity));
            return { previous };
        },
        onError: (error, { itemId }, context) => {
            if (context?.previous) queryClient.setQueryData(cartKey(userId), context.previous);
            toast.error(errorMessage(error), { id: `cart-error-${itemId}` });
        },
        onSuccess: (response) => {
            if (response && isLastUpdate()) setCart(response);
        },
        onSettled: () => (isLastUpdate() ? invalidateCart() : undefined),
    });
};

// itemId
export const useRemoveCartItem = () => {
    const { isLoggedIn } = useCartSession();
    const editGuestCart = useEditGuestCart();
    const optimisticRemove = useOptimisticRemove();
    const setCart = useSetCart();
    const invalidateCart = useInvalidate(CART_PREFIXES);
    return useMutation({
        mutationFn: async (itemId) =>
            isLoggedIn ? removeCartItem(itemId) : editGuestCart(() => removeFromGuestCart(itemId), (cart) => withoutLine(cart, itemId)),
        ...optimisticRemove,
        onSuccess: (response) => response && setCart(response),
        onSettled: invalidateCart,
    });
};

// itemId: leaves the cart at once, lands in the wishlist
export const useMoveToWishlist = () => {
    const optimisticRemove = useOptimisticRemove();
    const setCart = useSetCart();
    const invalidateAll = useInvalidate([...CART_PREFIXES, ...WISHLIST_PREFIXES]);
    return useMutation({
        mutationFn: moveCartItemToWishlist,
        ...optimisticRemove,
        onSuccess: setCart,
        onSettled: invalidateAll,
    });
};

export const useClearCart = () => {
    const { isLoggedIn } = useCartSession();
    const setCart = useSetCart();
    const invalidateCart = useInvalidate(CART_PREFIXES);
    return useMutation({
        mutationFn: async () => (isLoggedIn ? clearCart() : clearGuestCart()),
        onSuccess: (response) => response && setCart(response),
        onError: (error) => toast.error(errorMessage(error), { id: "cart-error-clear" }),
        onSettled: invalidateCart,
    });
};

// Wishlist "Move to Cart": { itemId (wishlist item), productId, variantId }
export const useMoveToCart = () => {
    const setCount = useSetCount();
    const invalidateAll = useInvalidate([...CART_PREFIXES, ...WISHLIST_PREFIXES]);
    return useMutation({
        mutationFn: moveWishlistItemToCart,
        onSuccess: (response) => setCount(response.data.count),
        onError: (error, { variantId }) => toast.error(errorMessage(error), { id: `cart-error-${variantId}` }),
        onSettled: invalidateAll,
    });
};

const showAddedToast = (message) =>
    toast.success(
        (t) => createElement(CartActionToast, { message, actionLabel: "View cart", to: FRONTEND_ROUTES.CART, toastId: t.id }),
        { id: "cart-added" }
    );

/**
 * Single entry point for cart actions (product cards, product detail page, sticky bar, wishlist page).
 * item: { productId, variantId, quantity } (+ wishlistItemId for Move to Cart). Guests add to the browser's cart (merged into
 * their account when they log in); Move to Cart needs an account (the wishlist does): guests go through the login gate
 * (toast + login, then back to this page) and get `null`. Failures are toasted by the mutation hooks.
 */
export const useCartActions = () => {
    const requireAuth = useRequireAuth();
    const navigate = useNavigate();
    const { mutateAsync: add, isPending: isAdding } = useAddToCart();
    const { mutateAsync: move, isPending: isMoving } = useMoveToCart();

    const addToCart = (item) => {
        return add(item)
            .then((response) => {
                showAddedToast("Added to cart");
                return response;
            })
            .catch(() => null);
    };

    // Add, then the cart. A 409 means it's already there (at the limit): go to the cart anyway.
    const buyNow = (item) => {
        return add(item)
            .then((response) => {
                navigate(FRONTEND_ROUTES.CART);
                return response;
            })
            .catch((error) => {
                if (error?.response?.status === 409 || error?.isGuestCartError) navigate(FRONTEND_ROUTES.CART);
                return null;
            });
    };

    const moveToCart = (item) => {
        if (!requireAuth("Log in to add items to your cart")) return Promise.resolve(null);
        return move({ itemId: item.wishlistItemId, productId: item.productId, variantId: item.variantId })
            .then((response) => {
                showAddedToast("Moved to cart");
                return response;
            })
            .catch(() => null);
    };

    return { addToCart, buyNow, moveToCart, isPending: isAdding || isMoving };
};

/**
 * Mounted once (App.jsx). When someone logs in or signs up with items in the guest cart, they're added to the account
 * cart (the server caps quantities at stock / the per-item limit), then the guest cart is emptied. Items that couldn't
 * be added are mentioned in a toast. If the merge fails the guest cart is kept for the next login.
 */
export const useGuestCartMerge = () => {
    const { isLoggedIn, userId, guestLines, waitingForMerge } = useCartSession();
    const invalidateCart = useInvalidate(CART_PREFIXES);
    const running = useRef(false);

    useEffect(() => {
        if (!waitingForMerge || !userId || running.current) return;
        running.current = true;
        mergeGuestCart(guestLines)
            .then((response) => {
                clearGuestCart();
                const skipped = response.data.skipped.length;
                if (skipped > 0) {
                    toast(
                        `${skipped} item${skipped === 1 ? "" : "s"} from before you logged in couldn't be added to your cart (sold out, unavailable or at the limit).`,
                        { id: "cart-merge-skipped", duration: 6000 }
                    );
                }
            })
            .catch(() => {
                markGuestMergeFailed(userId);
                toast.error("Couldn't add the items you picked before logging in. We'll try again next time you log in.", {
                    id: "cart-merge-failed",
                });
            })
            .finally(() => {
                running.current = false;
                invalidateCart();
            });
    }, [isLoggedIn, userId, guestLines, waitingForMerge, invalidateCart]);
};
