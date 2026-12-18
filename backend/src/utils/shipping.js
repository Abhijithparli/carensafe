// Used when the store_settings row is missing (it is created by migration 008, 550 since migration 010)
const DEFAULT_SHIPPING = { shippingFee: 50, freeShippingMinQty: null, freeShippingMinAmount: 550 };

// Same name rules as categoryOf in products.service.js: a combo that includes a razor is a combo, not a razor
const isComboName = (name = '') => /combo/i.test(name);
const isRazorName = (name = '') => /razor/i.test(name) && !isComboName(name);

/**
 * Shipping for a cart (rupees), the same as the company website:
 * - the flat fee, charged once per order when at least one line's product has `chargesShipping` on;
 * - free when the cart has a combo pack (razors in the same order ship with it);
 * - free when the pads reach a free-shipping rule set by the admin (only pads count: razors never make an order free,
 *   so a razor-only order always pays the fee, however many razors).
 * `lines`: available cart lines { name, quantity, lineTotal, chargesShipping }.
 */
const shippingFor = (lines, settings = DEFAULT_SHIPPING) => {
    const { shippingFee, freeShippingMinQty, freeShippingMinAmount } = settings;
    const padLines = lines.filter((line) => !isRazorName(line.name));
    const padUnits = padLines.reduce((total, line) => total + line.quantity, 0);
    const padSubtotal = padLines.reduce((total, line) => total + line.lineTotal, 0);
    const hasShippedItem = lines.some((line) => line.chargesShipping !== false);
    const hasCombo = lines.some((line) => isComboName(line.name));

    const unitsForFree = freeShippingMinQty ? Math.max(0, freeShippingMinQty - padUnits) : null;
    const amountForFree = freeShippingMinAmount ? Math.max(0, freeShippingMinAmount - padSubtotal) : null;
    const reachedFree = hasCombo || unitsForFree === 0 || amountForFree === 0;
    // Free-delivery hints only matter while a fee would be charged
    const showsHints = shippingFee > 0 && hasShippedItem && !reachedFree;

    return {
        shipping: showsHints ? shippingFee : 0,
        shippingFee,
        freeShippingMinQty,
        freeShippingMinAmount,
        // What counts toward the free-shipping rules
        padUnits,
        padSubtotal,
        // Still needed for free shipping (null: that rule is off or the cart already ships free)
        unitsForFreeShipping: showsHints ? unitsForFree : null,
        amountForFreeShipping: showsHints ? amountForFree : null
    };
};

module.exports = { DEFAULT_SHIPPING, shippingFor };
