import { categoryOf, formatPrice, isComboItem } from "./product";

// Wording and badges for the free-delivery offer, from the live shipping settings (GET /user/store/shipping, Admin ›
// Settings). Same rules as the API's utils/shipping.js: only pads count toward the free-delivery rules (either one met
// is enough), combo packs always ship free, a shipping fee of 0 makes every order free. `offer` may be undefined while
// it loads: then only what is always true (combos ship free) is claimed.

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const isEveryOrderFree = (offer) => Boolean(offer) && !(offer.shippingFee > 0);
const rulesOf = (offer) => (offer && !isEveryOrderFree(offer) ? { qty: offer.freeShippingMinQty || null, amount: offer.freeShippingMinAmount || null } : {});

// Shop / Cart banner: "Free delivery on pad orders of ₹550 or more!" (null: no rule to advertise)
export const offerHeadline = (offer) => {
  if (isEveryOrderFree(offer)) return "Free delivery on every order!";
  const { qty, amount } = rulesOf(offer);
  const rules = [qty && `${plural(qty, "pack")} of pads or more`, amount && `pad orders of ${formatPrice(amount)} or more`].filter(Boolean);
  return rules.length ? `Free delivery on ${rules.join(" or ")}!` : null;
};

// Home trust card, under "Free Delivery": "On pad orders of ₹550+"
export const offerShortText = (offer) => {
  if (isEveryOrderFree(offer)) return "On every order";
  const { qty, amount } = rulesOf(offer);
  if (qty && amount) return `On ${qty}+ pad packs or ${formatPrice(amount)}+`;
  if (amount) return `On pad orders of ${formatPrice(amount)}+`;
  if (qty) return `On ${qty}+ packs of pads`;
  return "On all combo packs";
};

// Top announcement bar: "Free Delivery on Pad Orders ₹550+ & All Combo Packs"
export const offerBarLabel = (offer) => {
  if (isEveryOrderFree(offer)) return "Free Delivery on Every Order";
  const { qty, amount } = rulesOf(offer);
  if (amount) return `Free Delivery on Pad Orders ${formatPrice(amount)}+ & All Combo Packs`;
  if (qty) return `Free Delivery on ${qty}+ Pad Packs & All Combo Packs`;
  return "Free Delivery on All Combo Packs";
};

// Whether one item at `price` ships free on its own (product badges): combos always, razors never (unless every order
// is free), pads from the amount rule (or a quantity rule of 1)
export const shipsFreeAlone = (item, price, offer) => {
  if (isComboItem(item)) return true;
  if (isEveryOrderFree(offer)) return true;
  if (categoryOf(item) === "razors") return false;
  const { qty, amount } = rulesOf(offer);
  return Boolean((amount && price >= amount) || qty === 1);
};

// Home CTA sentence: "Free delivery on pad orders of ₹550 or more, and always on our combo packs."
export const offerSentence = (offer) => {
  if (isEveryOrderFree(offer)) return "Free delivery on every order.";
  const headline = offerHeadline(offer);
  return headline ? `${headline.slice(0, -1)}, and always on our combo packs.` : "Free delivery, always, on our combo packs.";
};
