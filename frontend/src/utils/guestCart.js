import { useSyncExternalStore } from "react";

/**
 * The cart of a visitor who isn't logged in: [{ productId, variantId, quantity, addedAt }] in localStorage. The server
 * builds the cart page from it (POST /user/cart/guest, live prices and stock) and merges it into the account cart
 * after login (POST /user/cart/merge, see useGuestCartMerge). Limits match the server: 10 of a variant, 50 lines.
 * localStorage can be unavailable (private mode, blocked storage): the cart then lasts until the tab is closed.
 */
const KEY = "cns_guest_cart";
export const GUEST_MAX_ITEM_QUANTITY = 10;
export const GUEST_MAX_CART_ITEMS = 50;
const ID_PATTERN = /^[a-f0-9]{24}$/i;

// Same id the server gives a guest line (cart.service.js guestItemId)
export const guestItemId = (productId, variantId) => `${productId}-${variantId}`;

const isValidLine = (item) =>
  ID_PATTERN.test(item?.productId || "") &&
  ID_PATTERN.test(item?.variantId || "") &&
  Number.isInteger(item.quantity) &&
  item.quantity >= 1;

const read = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    const seen = new Set();
    return saved
      .filter(isValidLine)
      .filter((item) => {
        const id = guestItemId(item.productId, item.variantId);
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      })
      .slice(0, GUEST_MAX_CART_ITEMS)
      .map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        quantity: Math.min(item.quantity, GUEST_MAX_ITEM_QUANTITY),
        addedAt: typeof item.addedAt === "string" ? item.addedAt : new Date().toISOString(),
      }));
  } catch {
    return [];
  }
};

let items = read();
const listeners = new Set();

const write = (next) => {
  items = next;
  try {
    if (next.length) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch {
    // Storage unavailable: kept in memory only
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
  listeners.add(listener);
  // Another tab changed the cart
  const onStorage = (event) => {
    if (event.key !== KEY && event.key !== null) return;
    items = read();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

export const getGuestCart = () => items;

// The guest cart's lines; re-renders when they change (this tab or another)
export const useGuestCart = () => useSyncExternalStore(subscribe, getGuestCart);

export const guestCartCount = (lines) => lines.reduce((total, item) => total + item.quantity, 0);

const refuse = (message) => {
  const error = new Error(message);
  error.isGuestCartError = true;
  return error;
};

// Same rules as the server's addItem, except stock (checked when the cart page loads and at the merge)
export const addToGuestCart = ({ productId, variantId, quantity = 1 }) => {
  const existing = items.find((item) => item.productId === productId && item.variantId === variantId);
  if (existing) {
    if (existing.quantity + quantity > GUEST_MAX_ITEM_QUANTITY) {
      throw refuse(
        `You can buy up to ${GUEST_MAX_ITEM_QUANTITY} of this item, and you already have ${existing.quantity} in your cart.`
      );
    }
    write(items.map((item) => (item === existing ? { ...item, quantity: item.quantity + quantity } : item)));
  } else {
    if (items.length >= GUEST_MAX_CART_ITEMS) {
      throw refuse(`Your cart is full (${GUEST_MAX_CART_ITEMS} items). Remove an item to add a new one.`);
    }
    write([...items, { productId, variantId, quantity, addedAt: new Date().toISOString() }]);
  }
  return guestCartCount(items);
};

export const setGuestCartQuantity = (itemId, quantity) =>
  write(
    items.map((item) =>
      guestItemId(item.productId, item.variantId) === itemId
        ? { ...item, quantity: Math.min(Math.max(1, quantity), GUEST_MAX_ITEM_QUANTITY) }
        : item
    )
  );

export const removeFromGuestCart = (itemId) =>
  write(items.filter((item) => guestItemId(item.productId, item.variantId) !== itemId));

export const clearGuestCart = () => write([]);

// The account whose merge failed (the guest cart is kept for its next login; its own cart loads meanwhile)
let mergeFailedFor = null;
const mergeListeners = new Set();
export const markGuestMergeFailed = (userId) => {
  mergeFailedFor = userId;
  mergeListeners.forEach((listener) => listener());
};
const subscribeMerge = (listener) => {
  mergeListeners.add(listener);
  return () => mergeListeners.delete(listener);
};
export const useGuestMergeFailedFor = () => useSyncExternalStore(subscribeMerge, () => mergeFailedFor);
