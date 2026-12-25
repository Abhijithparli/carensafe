const productRepository = require('../../../repositories/user/product.repository');
const { compact } = require('../../../db/helpers');

// TODO: replace name matching with real `category` / `isCombo` fields on the product model
const COMBO_PATTERN = /combo/i;
const RAZOR_PATTERN = /razor/i;
const PADS_CATEGORY = { value: 'sanitary_pads', label: 'Sanitary Pads' };
const RAZORS_CATEGORY = { value: 'razors', label: 'Razors' };
const CATEGORIES = [PADS_CATEGORY, RAZORS_CATEGORY];
const NEW_PRODUCT_MS = 30 * 24 * 60 * 60 * 1000;
const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

// Storefront sort keys (ORDER BY lives in the product repository)
const SORT_OPTIONS = ['newest', 'name_asc', 'name_desc', 'price_asc', 'price_desc'];

const isComboName = (name) => COMBO_PATTERN.test(name);

// A combo that includes a razor is still a pad pack. Keep in step with `filters.razor` in the product repository.
const categoryOf = (name) => (RAZOR_PATTERN.test(name) && !isComboName(name) ? RAZORS_CATEGORY : PADS_CATEGORY);

const isNewProduct = (createdAt) => Date.now() - new Date(createdAt).getTime() < NEW_PRODUCT_MS;

// Combo variants use sizes like "XL/XXL"; each part counts as a size for filtering
const splitSize = (size = '') => size.split('/').map((part) => part.trim().toUpperCase()).filter(Boolean);

const sizeRank = (size) => {
    const index = SIZE_ORDER.indexOf(size);
    return index === -1 ? SIZE_ORDER.length : index;
};

const sortSizes = (sizes) => [...sizes].sort((a, b) => sizeRank(a) - sizeRank(b) || a.localeCompare(b));

// Storefront card (one active product) + derived fields
const toCardItem = (item) => ({
    ...item,
    sizes: item.optionCount ? sortSizes(new Set(item.sizes.flatMap(splitSize))) : [...new Set(item.sizes)].filter(Boolean),
    category: categoryOf(item.name).value,
    isCombo: isComboName(item.name),
    isNew: isNewProduct(item.createdAt)
});

const notFoundError = () => {
    const error = new Error('Product not found.');
    error.statusCode = 404;
    return error;
};

class ProductsService {
    async getProducts({ page, limit, search, category, combo, sizes = [], minPrice, maxPrice, inStock, sort }) {
        if (category && !CATEGORIES.some(({ value }) => value === category)) {
            return { data: [], total: 0, page, limit, totalPages: 0 };
        }

        const result = await productRepository.findActiveProductsPaginated({
            filters: {
                combo,
                razor: category ? category === RAZORS_CATEGORY.value : undefined,
                search: search || undefined,
                sizes: sizes.map((size) => size.trim().toUpperCase()).filter(Boolean),
                minPrice,
                maxPrice,
                inStock
            },
            sort: SORT_OPTIONS.includes(sort) ? sort : 'newest',
            page,
            limit
        });

        result.data = result.data.map(toCardItem);
        return result;
    }

    // Options for the shop filters, computed from what's actually for sale
    async getFilterOptions() {
        const products = await productRepository.findActiveForFilters();
        const sizes = new Set();
        let minPrice = Infinity;
        let maxPrice = -Infinity;
        let productCount = 0;
        const categoryCounts = {};
        let comboCount = 0;

        products.forEach((product) => {
            const variants = product.variants.filter((variant) => variant.isActive);
            if (variants.length === 0) return;

            // Counts are per shop card: one per variant, or one for a whole product sold in option combinations
            const cards = product.options.length > 0 ? 1 : variants.length;
            productCount += cards;
            const category = categoryOf(product.name).value;
            categoryCounts[category] = (categoryCounts[category] || 0) + cards;
            if (isComboName(product.name)) comboCount += cards;
            variants.forEach((variant) => {
                splitSize(variant.size).forEach((size) => sizes.add(size));
                minPrice = Math.min(minPrice, variant.price);
                maxPrice = Math.max(maxPrice, variant.price);
            });
        });

        return {
            categories: CATEGORIES.filter(({ value }) => categoryCounts[value] > 0).map((category) => ({
                ...category,
                count: categoryCounts[category.value]
            })),
            sizes: sortSizes(sizes),
            priceRange: productCount > 0 ? { min: minPrice, max: maxPrice } : { min: 0, max: 0 },
            comboCount
        };
    }

    async getProductById(productId) {
        const product = await productRepository.findActiveById(productId);
        const variants = product ? product.variants.filter((variant) => variant.isActive) : [];

        if (!product || variants.length === 0) {
            throw notFoundError();
        }

        return {
            _id: product._id,
            name: product.name,
            description: product.description,
            category: categoryOf(product.name).value,
            isCombo: isComboName(product.name),
            isNew: isNewProduct(product.createdAt),
            createdAt: product.createdAt,
            // Only choices some active combination uses, in the admin's order; [] for simple products
            options: product.options.map((group, index) => ({
                name: group.name,
                values: group.values.filter((value) => variants.some((variant) => variant.optionValues[index] === value))
            })),
            variants: variants.map((variant) => ({
                _id: variant._id,
                name: variant.name,
                size: variant.size,
                price: variant.price,
                stock: variant.stock,
                images: variant.images.map((image) => image.url),
                ...(variant.optionValues.length > 0 && { optionValues: variant.optionValues }),
                ...compact({ mrp: variant.mrp, pieces: variant.pieces, contents: variant.contents, note: variant.note })
            }))
        };
    }

    // Same kind (combo or not) first, newest first, topped up with the other kind; never the product itself
    async getSimilarProducts(productId, limit) {
        const product = await productRepository.findActiveById(productId);
        if (!product) {
            throw notFoundError();
        }

        const isCombo = isComboName(product.name);
        const similar = await productRepository.findActiveProductsPaginated({
            filters: { excludeProductId: productId, combo: isCombo },
            sort: 'newest',
            page: 1,
            limit
        });
        let items = similar.data;

        if (items.length < limit) {
            const others = await productRepository.findActiveProductsPaginated({
                filters: { excludeProductId: productId, combo: !isCombo },
                sort: 'newest',
                page: 1,
                limit: limit - items.length
            });
            items = items.concat(others.data);
        }

        return items.map(toCardItem);
    }

    // List-card shape for one product document (e.g. a wishlist entry). Shows `preferredVariantId` while it's active,
    // else the first in-stock variant. An inactive product, or one with no active variant, comes back with
    // `isAvailable: false`, built from all its variants so the card can still show a name and image
    // (a product deleted from the DB is just `{ _id }`: no name, no image).
    buildProductCard(product, preferredVariantId) {
        const allVariants = product.variants || [];
        const activeVariants = product.isActive ? allVariants.filter((variant) => variant.isActive) : [];
        const isAvailable = activeVariants.length > 0;
        const variants = isAvailable ? activeVariants : allVariants;
        const prices = variants.map((variant) => variant.price);
        const defaultVariant = variants.find((variant) => String(variant._id) === String(preferredVariantId)) ||
            variants.find((variant) => variant.stock > 0) ||
            variants[0] || { images: [] };

        return {
            ...toCardItem({
                _id: product._id,
                name: product.name,
                createdAt: product.createdAt,
                minPrice: prices.length > 0 ? Math.min(...prices) : 0,
                maxPrice: prices.length > 0 ? Math.max(...prices) : 0,
                sizes: variants.map((variant) => variant.size),
                inStock: isAvailable && defaultVariant.stock > 0,
                defaultVariant: {
                    _id: defaultVariant._id,
                    name: defaultVariant.name,
                    size: defaultVariant.size,
                    price: defaultVariant.price,
                    ...compact({ mrp: defaultVariant.mrp }),
                    stock: defaultVariant.stock,
                    images: defaultVariant.images.slice(0, 2).map((image) => image.url)
                }
            }),
            isAvailable
        };
    }
}

module.exports = new ProductsService();
