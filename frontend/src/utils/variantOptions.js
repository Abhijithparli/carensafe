// Option products (Type × Pack …). Same limits as the backend's utils/variantOptions.js
export const MAX_GROUPS = 3;
export const MAX_CHOICES = 12;
export const MAX_COMBINATIONS = 60;
export const MAX_FILES = 30; // photos per request

const sameText = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
export const hasChoice = (values, value) => values.some((known) => sameText(known, value));

// groups: [{ values }] → [["Herbal Cooling", "L-Size"], ...] in the groups' order
export const combinationsOf = (groups) =>
  groups.length === 0 || groups.some((group) => group.values.length === 0)
    ? []
    : groups.reduce((rows, group) => rows.flatMap((row) => group.values.map((value) => [...row, value])), [[]]);

export const combinationKey = (values) => values.join("\u0000");

// Message for a price / MRP / stock typed by the admin, or null
export const priceError = (price) => (price === "" || !(Number(price) > 0) ? "Enter a price" : null);
export const mrpError = (mrp, price) => (mrp !== "" && Number(mrp) < Number(price) ? "MRP is below the price" : null);
export const stockError = (stock) => (stock !== "" && !/^\d+$/.test(String(stock)) ? "Use a whole number" : null);

/**
 * The variant to show after picking `value` for group `index`: keeps the choices before it, and as many after it as
 * possible; in-stock combinations win. undefined when nothing on sale matches.
 */
export const variantAfterPick = (variants, current, index, value) => {
  const score = (variant) =>
    (variant.stock > 0 ? 100 : 0) + variant.optionValues.filter((choice, i) => i > index && choice === current[i]).length;
  return variants
    .filter((variant) => variant.optionValues[index] === value && variant.optionValues.every((choice, i) => i >= index || choice === current[i]))
    .sort((a, b) => score(b) - score(a))[0];
};

// Messages of the fields being edited go away (MRP is checked against the price, so either clears it)
export const withoutErrors = (errors, change) =>
  Object.fromEntries(Object.entries(errors).filter(([field]) => !(field in change) && !(field === "mrp" && "price" in change)));

export const variantErrors = (form) => {
  const errors = { price: priceError(form.price), mrp: mrpError(form.mrp, form.price), stock: stockError(form.stock) };
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
};
