const cartRepository = require('../../../repositories/user/cart.repository');
const productRepository = require('../../../repositories/user/product.repository');
const wishlistRepository = require('../../../repositories/user/wishlist.repository');
const productsService = require('../products/products.service');
const wishlistService = require('../wishlist/wishlist.service');
const { MAX_ITEM_QUANTITY, MAX_CART_ITEMS } = require('../../../config/cart');
const settingsRepository = require('../../../repositories/system/settings.repository');
const { DEFAULT_SHIPPING, shippingFor } = require('../../../utils/shipping');
const { isUniqueViolation } = require('../../../db');

const RECOMMENDATION_LIMIT = 8;
// Newest active products considered for "You may also like"
const RECOMMENDATION_POOL = 50;

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const sameId = (a, b) => String(a) === String(b);

const sum = (values) => values.reduce((total, value) => total + value, 0);

// Units in the cart (header badge), whatever their state
const countUnits = (cart) => sum((cart?.items || []).map((item) => item.quantity));

const findLine = (cart, itemId) => {
    const line = cart?.items.find((item) => sameId(item._id, itemId));
    if (!line) {
        throw httpError('Item not found in your cart.', 404);
    }
    return line;
};

const toItemRef = (item) => ({ itemId: item._id, productId: item.product, variantId: item.variant, quantity: item.quantity });

// One cart line from live product data. Deleted / inactive products and variants come back `unavailable`,
// sold-out variants `out_of_stock` (both excluded from totals); a quantity above the stock is shown reduced
// (`quantity_reduced`) without writing it back, so checkout must check stock again.
const buildLine = (item) => {
    const product = item.product || {};
    const variants = product.variants || [];
    const variant = variants.find((v) => sameId(v._id, item.variant));
    const isListed = Boolean(product.name && product.isActive && variant && variant.isActive);
    const stock = isListed ? variant.stock : 0;

    let issue = null;
    if (!isListed) issue = 'unavailable';
    else if (stock <= 0) issue = 'out_of_stock';
    else if (stock < item.quantity) issue = 'quantity_reduced';

    const isAvailable = issue === null || issue === 'quantity_reduced';
    const quantity = issue === 'quantity_reduced' ? stock : item.quantity;
    const price = variant ? variant.price : null;
    // No MRP set on the variant: it falls back to the price (no discount shown)
    const mrp = variant ? Math.max(variant.mrp || 0, variant.price) : null;
    const imageVariant = variant || variants[0];

    return {
        itemId: item._id,
        productId: product._id,
        variantId: item.variant,
        name: product.name || null,
        variantName: variant ? variant.name : null,
        image: imageVariant?.images?.[0]?.url || null,
        size: variant ? variant.size : null,
        pieces: variant?.pieces ?? null,
        contents: variant?.contents ?? null,
        price,
        mrp,
        quantity,
        lineTotal: price === null ? 0 : price * quantity,
        chargesShipping: product.chargesShipping !== false,
        stock,
        maxQuantity: Math.min(MAX_ITEM_QUANTITY, stock),
        isAvailable,
        issue,
        addedAt: item.addedAt
    };
};

// Computed here from live data, never taken from the client. Shipping follows Admin › Settings (utils/shipping.js);
// checkout charges exactly summary.shipping.
const buildSummary = (lines, cart, shippingSettings) => {
    const available = lines.filter((line) => line.isAvailable);
    const subtotal = sum(available.map((line) => line.lineTotal));
    const mrpTotal = sum(available.map((line) => line.mrp * line.quantity));
    const shipping = shippingFor(available, shippingSettings);

    return {
        itemCount: sum(available.map((line) => line.quantity)),
        totalQuantity: countUnits(cart),
        subtotal,
        mrpTotal,
        savings: mrpTotal - subtotal,
        ...shipping,
        total: subtotal + shipping.shipping
    };
};

// { items (newest first), summary } for a cart populated with its products (or null)
const toCartResponse = async (cart) => {
    const items = [...(cart?.items || [])]
        .sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt))
        .map(buildLine);
    const shippingSettings = (await settingsRepository.getShipping()) || DEFAULT_SHIPPING;
    return { items, summary: buildSummary(items, cart, shippingSettings) };
};

// Recommendation card for one specific variant: its own price and size, not the product's range
// A guest cart line's id (the guest cart lives in the browser): the same id the frontend gives it (utils/guestCart.js)
const guestItemId = (productId, variantId) => `${productId}-${variantId}`;

// Guest lines [{ productId, variantId, quantity, addedAt? }] → a cart shaped like findByUserWithProducts
// (each line's `product` loaded; a product that no longer exists stays `{ _id }`, so the line shows as unavailable)
const buildGuestCart = async (items) => {
    const ids = [...new Set(items.map((item) => item.productId))];
    const products = await Promise.all(ids.map((id) => productRepository.findById(id)));
    const byId = new Map(ids.map((id, index) => [id, products[index] || { _id: id }]));
    return {
        items: items.map((item) => ({
            _id: guestItemId(item.productId, item.variantId),
            product: byId.get(item.productId),
            variant: item.variantId,
            quantity: item.quantity,
            addedAt: item.addedAt || new Date(0)
        }))
    };
};

// Recommendable variants of one product: each its own card (like the shop), but only the first of an option product
const recommendable = (product, isRecommendable) => {
    const variants = product.variants.filter(isRecommendable);
    return product.options?.length > 0 ? variants.slice(0, 1) : variants;
};

const variantCard = (product, variant) => ({
    ...productsService.buildProductCard(product, variant._id),
    minPrice: variant.price,
    maxPrice: variant.price,
    sizes: [variant.size].filter(Boolean)
});

class CartService {
    async getCart(userId) {
        const cart = await cartRepository.findByUserWithProducts(userId);
        return toCartResponse(cart);
    }

    // A guest's cart (sent by the browser): same { items, summary } as getCart, from live product data
    async previewGuestCart(items) {
        return toCartResponse(await buildGuestCart(items));
    }

    /**
     * After login / signup: adds the guest's lines to the account cart (oldest first). Each line is capped so the
     * account's line never passes min(10, stock); lines that can't be added at all (unavailable, sold out, already
     * at the limit, cart full) are skipped. Returns { merged, skipped: [{ productId, variantId, reason }], count }.
     */
    async mergeGuestCart(userId, items) {
        const ordered = [...items].sort((a, b) => new Date(a.addedAt || 0) - new Date(b.addedAt || 0));
        let merged = 0;
        const skipped = [];
        for (const item of ordered) {
            try {
                const variant = await this.getPurchasableVariant(item.productId, item.variantId);
                const cart = await cartRepository.findByUser(userId);
                const existing = cart.items.find((line) => sameId(line.variant, item.variantId));
                const room = Math.min(MAX_ITEM_QUANTITY, variant.stock) - (existing?.quantity || 0);
                if (room <= 0) {
                    skipped.push({ productId: item.productId, variantId: item.variantId, reason: 'Already in your cart at the limit.' });
                    continue;
                }
                await this.addItem(userId, item.productId, item.variantId, Math.min(item.quantity, room));
                merged += 1;
            } catch (error) {
                // Unexpected errors fail the merge (the browser keeps the guest cart); refusals skip the line
                if (!error.statusCode) throw error;
                skipped.push({ productId: item.productId, variantId: item.variantId, reason: error.message });
            }
        }
        return { merged, skipped, count: await this.getCount(userId) };
    }

    async getCount(userId) {
        const cart = await cartRepository.findByUser(userId);
        return countUnits(cart);
    }

    // Active product + active, in-stock variant of it
    async getPurchasableVariant(productId, variantId) {
        const product = await productRepository.findActiveById(productId);
        if (!product) {
            throw httpError('Product not found.', 404);
        }

        const variant = product.variants.find((v) => sameId(v._id, variantId));
        if (!variant) {
            throw httpError('This variant does not belong to the product.', 400);
        }
        if (!variant.isActive) {
            throw httpError('This item is no longer available.', 400);
        }
        if (variant.stock <= 0) {
            throw httpError('This item is out of stock.', 400);
        }
        return variant;
    }

    // Same variant already in the cart → its quantity goes up, never past min(10, stock)
    async increaseQuantity(userId, line, variant, quantity) {
        const limit = Math.min(MAX_ITEM_QUANTITY, variant.stock);
        if (line.quantity + quantity > limit) {
            const reason = variant.stock < MAX_ITEM_QUANTITY
                ? `Only ${variant.stock} left in stock`
                : `You can buy up to ${MAX_ITEM_QUANTITY} of this item`;
            throw httpError(`${reason}, and you already have ${line.quantity} in your cart.`, 409);
        }

        const cart = await cartRepository.updateItemQuantity(userId, line._id, line.quantity + quantity);
        const item = findLine(cart, line._id);
        return { item: toItemRef(item), count: countUnits(cart) };
    }

    async addItem(userId, productId, variantId, quantity = 1) {
        const variant = await this.getPurchasableVariant(productId, variantId);
        const cart = await cartRepository.findByUser(userId);
        const existing = cart?.items.find((item) => sameId(item.variant, variantId));
        if (existing) {
            return this.increaseQuantity(userId, existing, variant, quantity);
        }

        if (quantity > variant.stock) {
            throw httpError(`Only ${variant.stock} left in stock.`, 400);
        }
        if ((cart?.items.length || 0) >= MAX_CART_ITEMS) {
            throw httpError(`Your cart is full (${MAX_CART_ITEMS} items). Remove an item to add a new one.`, 409);
        }

        try {
            const updated = await cartRepository.pushItem(userId, { product: productId, variant: variantId, quantity });
            const item = updated.items.find((line) => sameId(line.variant, variantId));
            return { item: toItemRef(item), count: countUnits(updated) };
        } catch (error) {
            // A concurrent request added the same variant between the read above and this write
            if (isUniqueViolation(error, 'cart_items_user_product_variant_key')) {
                const current = await cartRepository.findByUser(userId);
                const line = current?.items.find((item) => sameId(item.variant, variantId));
                if (line) return this.increaseQuantity(userId, line, variant, quantity);
            }
            throw error;
        }
    }

    async updateQuantity(userId, itemId, quantity) {
        const line = findLine(await cartRepository.findByUser(userId), itemId);

        const product = await productRepository.findActiveById(line.product);
        const variant = product?.variants.find((v) => sameId(v._id, line.variant));
        if (!variant || !variant.isActive) {
            throw httpError('This item is no longer available.', 400);
        }
        if (variant.stock <= 0) {
            throw httpError('This item is out of stock.', 400);
        }
        if (quantity > variant.stock) {
            throw httpError(`Only ${variant.stock} left in stock.`, 400);
        }

        await cartRepository.updateItemQuantity(userId, itemId, quantity);
        return this.getCart(userId);
    }

    async removeItem(userId, itemId) {
        const cart = await cartRepository.pullItem(userId, itemId);
        if (!cart) {
            throw httpError('Item not found in your cart.', 404);
        }
        return this.getCart(userId);
    }

    async clearCart(userId) {
        await cartRepository.clear(userId);
        return toCartResponse(null);
    }

    // Remove from the cart first (the wishlist refuses items that are in the cart), then save to the wishlist;
    // if saving fails the line goes back into the cart. Already in the wishlist counts as moved.
    async moveToWishlist(userId, itemId) {
        const line = findLine(await cartRepository.findByUser(userId), itemId);
        const alreadySaved = await wishlistRepository.findOwnByVariant(userId, line.product, line.variant);

        await cartRepository.pullItem(userId, itemId);
        if (!alreadySaved) {
            try {
                await wishlistService.addToWishlist(userId, String(line.product), String(line.variant));
            } catch (error) {
                await cartRepository.pushItem(userId, {
                    product: line.product,
                    variant: line.variant,
                    quantity: line.quantity,
                    addedAt: line.addedAt
                });
                throw error;
            }
        }
        return this.getCart(userId);
    }

    // Wishlist "Move to Cart": add one of exactly the saved variant, then remove only that wishlist item
    async moveFromWishlist(userId, wishlistItemId) {
        const saved = await wishlistService.getItem(userId, wishlistItemId);
        const result = await this.addItem(userId, String(saved.product), String(saved.variant), 1);
        await wishlistService.removeItem(userId, wishlistItemId);
        return result;
    }

    // Up to 8 in-stock product cards, never a variant already in the cart:
    // 1. other variants/sizes of products in the cart, 2. products of the same kind (combo or not; it stands in
    // for category until products have one), 3. the newest products (bestsellers stand-in until orders exist)
    async getRecommendations(userId) {
        return this.recommendationsFor(await cartRepository.findByUserWithProducts(userId));
    }

    // The same for a guest's cart (sent by the browser)
    async getGuestRecommendations(items) {
        return this.recommendationsFor(await buildGuestCart(items));
    }

    // Recommendations for a cart loaded with its products (account or guest)
    async recommendationsFor(cart) {
        const newest = await productRepository.findActiveNewest(RECOMMENDATION_POOL);
        const items = cart?.items || [];
        const cartVariantIds = new Set(items.map((item) => String(item.variant)));
        const cartProducts = items.map((item) => item.product).filter((product) => product?.name);
        const cartProductIds = new Set(items.map((item) => String(item.product?._id)));
        const isRecommendable = (variant) =>
            variant.isActive && variant.stock > 0 && !cartVariantIds.has(String(variant._id));

        const cards = [];
        const seenProducts = new Set();
        cartProducts.forEach((product) => {
            if (!product.isActive || seenProducts.has(String(product._id))) return;
            seenProducts.add(String(product._id));
            recommendable(product, isRecommendable).forEach((variant) => cards.push(variantCard(product, variant)));
        });

        const cartKinds = new Set(cartProducts.map((product) => productsService.buildProductCard(product).isCombo));
        const others = newest
            .filter((product) => !cartProductIds.has(String(product._id)))
            .flatMap((product) => recommendable(product, isRecommendable).map((variant) => variantCard(product, variant)));
        const sameKind = others.filter((card) => cartKinds.has(card.isCombo));
        const otherKind = others.filter((card) => !cartKinds.has(card.isCombo));

        return [...cards, ...sameKind, ...otherKind].slice(0, RECOMMENDATION_LIMIT);
    }
}

module.exports = new CartService();
