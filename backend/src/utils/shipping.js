// Used when the store_settings row is missing (it is created by migration 008)
const DEFAULT_SHIPPING = { shippingFee: 50, freeShippingMinQty: null, freeShippingMinAmount: 399 };

/**
 * Shipping for a cart (rupees): the flat fee, charged once per order when at least one line's product has
 * `chargesShipping` on, unless a free-shipping rule set by the admin is met (all units count toward the quantity rule,
 * the subtotal toward the amount rule). `lines`: available cart lines { quantity, lineTotal, chargesShipping }.
 */
const shippingFor = (lines, settings = DEFAULT_SHIPPING) => {
    const { shippingFee, freeShippingMinQty, freeShippingMinAmount } = settings;
    const units = lines.reduce((total, line) => total + line.quantity, 0);
    const subtotal = lines.reduce((total, line) => total + line.lineTotal, 0);
    const hasShippedItem = lines.some((line) => line.chargesShipping !== false);

    const unitsForFree = freeShippingMinQty ? Math.max(0, freeShippingMinQty - units) : null;
    const amountForFree = freeShippingMinAmount ? Math.max(0, freeShippingMinAmount - subtotal) : null;
    const reachedFree = unitsForFree === 0 || amountForFree === 0;
    // Free-delivery hints only matter while a fee would be charged
    const showsHints = shippingFee > 0 && hasShippedItem && !reachedFree;

    return {
        shipping: showsHints ? shippingFee : 0,
        shippingFee,
        freeShippingMinQty,
        freeShippingMinAmount,
        // Still needed for free shipping (null: that rule is off or the cart already ships free)
        unitsForFreeShipping: showsHints ? unitsForFree : null,
        amountForFreeShipping: showsHints ? amountForFree : null
    };
};

module.exports = { DEFAULT_SHIPPING, shippingFor };
