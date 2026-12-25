const productRepository = require('../../../repositories/user/product.repository');
const cloudinaryUtil = require('../../../utils/cloudinary');
const { isUniqueViolation } = require('../../../db');
const {
    MAX_COMBINATIONS,
    cleanLabel,
    sameLabel,
    normalizeOptions,
    matchCombination,
    combinationKey,
    combinationName,
    deriveSize,
    derivePieces
} = require('../../../utils/variantOptions');

const MAX_IMAGES = 3;

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Prices in rupees (≥ 0, at most 2 decimals), stock a whole number ≥ 0
const toPrice = (value) => {
    const price = Number(value);
    // At most 2 decimals, with a float tolerance (19.99 * 100 is 1998.9999…, which an exact comparison would reject)
    if (!Number.isFinite(price) || price < 0 || Math.abs(price * 100 - Math.round(price * 100)) > 1e-6) {
        throw httpError('Price must be a positive amount in rupees.', 400);
    }
    return price;
};
const toStock = (value) => {
    const stock = Number(value);
    if (!Number.isInteger(stock) || stock < 0) throw httpError('Stock must be a whole number of 0 or more.', 400);
    return stock;
};

// Optional fields: '' or null clears them
const isBlank = (value) => value === undefined || value === null || String(value).trim() === '';
const toMrp = (value, price) => {
    if (isBlank(value)) return null;
    const mrp = toPrice(value);
    if (mrp < price) throw httpError("MRP can't be lower than the selling price.", 400);
    return mrp;
};
const toPieces = (value) => {
    if (isBlank(value)) return null;
    const pieces = Number(value);
    if (!Number.isInteger(pieces) || pieces < 1) throw httpError('Pieces must be a whole number of 1 or more.', 400);
    return pieces;
};
const toText = (value, label, max) => {
    if (isBlank(value)) return null;
    const text = cleanLabel(value);
    if (text.length > max) throw httpError(`${label} can be at most ${max} characters.`, 400);
    return text;
};

// A combination's own fields (everything but its name and photos)
const toCombination = (raw, optionValues) => {
    if (isBlank(raw.price) || Number(raw.price) === 0) throw httpError(`Enter a price for ${optionValues.join(', ')}.`, 400);
    const price = toPrice(raw.price);
    const contents = toText(raw.contents, 'Contents', 120);
    return {
        optionValues,
        price,
        mrp: toMrp(raw.mrp, price),
        stock: isBlank(raw.stock) ? 0 : toStock(raw.stock),
        contents,
        size: isBlank(raw.size) ? deriveSize(contents, optionValues) : cleanLabel(raw.size),
        pieces: toPieces(raw.pieces) || derivePieces(contents),
        sku: toText(raw.sku, 'SKU', 60),
        note: toText(raw.note, 'Note', 200)
    };
};

const imagesFrom = (files, fieldname) =>
    (files || []).filter((file) => file.fieldname === fieldname).map((file) => cloudinaryUtil.uploadedImage(file));

const checkImages = (images, label) => {
    if (images.length === 0) throw httpError(`Add at least one photo for ${label}.`, 400);
    if (images.length > MAX_IMAGES) throw httpError(`${label} can have at most ${MAX_IMAGES} photos.`, 400);
    return images;
};

// Duplicate SKUs / combinations are caught by unique indexes (migration 013)
const withConflicts = async (save) => {
    try {
        return await save();
    } catch (error) {
        if (isUniqueViolation(error, 'product_variants_sku_key')) throw httpError('This SKU is already used by another variant.', 409);
        if (isUniqueViolation(error, 'product_variants_option_values_key')) throw httpError('This combination already exists.', 409);
        throw error;
    }
};

class AdminProductService {
    /**
     * A product sold in option combinations. options: [{ name, values }]; variants: [{ optionValues, price, mrp, stock,
     * contents, sku, note }]. Photos: `images_<index>` for one combination, else the shared `images_shared` ones.
     */
    async createOptionProduct({ name, description }, files, rawOptions, rawVariants) {
        const options = normalizeOptions(rawOptions);
        if (rawVariants.length === 0) throw httpError('Add at least one combination.', 400);
        if (rawVariants.length > MAX_COMBINATIONS) throw httpError(`A product can have at most ${MAX_COMBINATIONS} combinations.`, 400);

        const shared = imagesFrom(files, 'images_shared');
        const variants = rawVariants.map((raw, index) => {
            const optionValues = matchCombination(options, raw?.optionValues);
            const own = imagesFrom(files, `images_${index}`);
            return {
                ...toCombination(raw, optionValues),
                name: combinationName(name, optionValues),
                images: checkImages(own.length > 0 ? own : shared, optionValues.join(', '))
            };
        });
        if (new Set(variants.map((variant) => combinationKey(variant.optionValues))).size !== variants.length) {
            throw httpError('The same combination is listed twice.', 400);
        }
        return withConflicts(() => productRepository.create({ name: cleanLabel(name), description, options, variants }));
    }

    /**
     * Adds one combination to an option product. New choices are added to their group. Photos: uploaded `images`, else those of
     * `copyImagesFrom` (a variant of the same product).
     */
    async addVariant(productId, raw, files) {
        const uploaded = imagesFrom(files, 'images');
        const product = await withConflicts(() =>
            productRepository.addVariant(productId, (current) => {
                if (current.options.length === 0) throw httpError("This product isn't sold in option combinations.", 400);
                if (current.variants.length >= MAX_COMBINATIONS) {
                    throw httpError(`A product can have at most ${MAX_COMBINATIONS} combinations.`, 400);
                }
                const wanted = Array.isArray(raw.optionValues) ? raw.optionValues : [];
                const options = normalizeOptions(
                    current.options.map((group, index) => {
                        const value = cleanLabel(wanted[index]);
                        const isNew = value && !group.values.some((known) => sameLabel(known, value));
                        return isNew ? { ...group, values: [...group.values, value] } : group;
                    })
                );
                const optionValues = matchCombination(options, wanted);
                const source = current.variants.find((variant) => String(variant._id) === String(raw.copyImagesFrom));
                return {
                    options,
                    variant: {
                        ...toCombination(raw, optionValues),
                        name: combinationName(current.name, optionValues),
                        images: checkImages(uploaded.length > 0 ? uploaded : source?.images || [], optionValues.join(', '))
                    }
                };
            })
        );
        if (!product) throw httpError('Product not found', 404);
        return product;
    }

    async getProduct(productId) {
        const product = await productRepository.findById(productId);
        if (!product) throw httpError('Product not found', 404);
        return product;
    }

    async createProduct(productData, files, variants) {
        const { name, description } = productData;
        
        const mappedVariants = variants.map((v, index) => {
            const variantImages = files.filter(f => f.fieldname === `images_${index}`).map(file => cloudinaryUtil.uploadedImage(file));

            // The variant name is explicitly requested to be OriginalName + VariantName
            const fullVariantName = `${name} ${v.variantName}`.trim();

            return {
                name: fullVariantName,
                size: v.size,
                price: toPrice(v.price),
                stock: v.stock === undefined || v.stock === '' ? 0 : toStock(v.stock),
                images: variantImages
            };
        });

        const newProduct = {
            name,
            description,
            variants: mappedVariants
        };

        return await productRepository.create(newProduct);
    }

    async getAllProducts(page, limit, search) {
        // Matched literally (ILIKE), never as a pattern
        return productRepository.findAll({ search: String(search || '') }, page, limit);
    }
    async updateProductShipping(productId, chargesShipping) {
        const product = await productRepository.updateChargesShipping(productId, chargesShipping);
        if (!product) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }
        return product;
    }

    async updateProductStatus(productId, isActive) {
        const product = await productRepository.updateStatus(productId, isActive);
        if (!product) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }
        return product;
    }

    async updateVariant(productId, variantId, variantData, files) {
        const product = await productRepository.findById(productId);
        if (!product) {
            const error = new Error('Product not found');
            error.statusCode = 404;
            throw error;
        }
        
        const variant = product.variants.find(v => String(v._id) === String(variantId));
        if (!variant) {
            const error = new Error('Variant not found');
            error.statusCode = 404;
            throw error;
        }

        let finalImages = variant.images;
        
        if (variantData.existingImages !== undefined) {
            // Keep only those images that are in existingImages array
            finalImages = variant.images.filter(img => 
                variantData.existingImages.some(eImg => eImg.url === img.url || eImg.publicId === img.publicId)
            );
        }

        if (files && files.length > 0) {
            const newImages = files.map(file => cloudinaryUtil.uploadedImage(file));
            finalImages = [...finalImages, ...newImages];
        }

        if (variantData.existingImages !== undefined || (files && files.length > 0)) {
            variantData.images = finalImages;
        }
        delete variantData.existingImages;
        if (variantData.price !== undefined) variantData.price = toPrice(variantData.price);
        if (variantData.stock !== undefined) variantData.stock = toStock(variantData.stock);
        if (variantData.contents !== undefined) variantData.contents = toText(variantData.contents, 'Contents', 120);
        if (variantData.pieces !== undefined) variantData.pieces = toPieces(variantData.pieces);
        if (variantData.sku !== undefined) variantData.sku = toText(variantData.sku, 'SKU', 60);
        if (variantData.note !== undefined) variantData.note = toText(variantData.note, 'Note', 200);
        if (variantData.mrp !== undefined || (variantData.price !== undefined && variant.mrp !== undefined)) {
            variantData.mrp = toMrp(variantData.mrp !== undefined ? variantData.mrp : variant.mrp, variantData.price ?? variant.price);
        }

        return withConflicts(() => productRepository.updateVariant(productId, variantId, variantData));
    }
}

module.exports = new AdminProductService();
