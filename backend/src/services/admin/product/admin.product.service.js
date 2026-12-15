const productRepository = require('../../../repositories/user/product.repository');
const cloudinaryUtil = require('../../../utils/cloudinary');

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

class AdminProductService {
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

        const updatedProduct = await productRepository.updateVariant(productId, variantId, variantData);
        return updatedProduct;
    }
}

module.exports = new AdminProductService();
