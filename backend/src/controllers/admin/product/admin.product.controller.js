const adminProductService = require('../../../services/admin/product/admin.product.service');
const { publicMessage } = require('../../../utils/publicError');

class AdminProductController {
    async createProduct(req, res) {
        try {
            const { name, description } = req.body;
            let variants;

            try {
                variants = JSON.parse(req.body.variants);
                if (!Array.isArray(variants)) throw new Error('not an array');
            } catch (e) {
                console.log("Validation Failed: Invalid variants format", req.body.variants);
                return res.status(400).json({ success: false, message: 'Invalid variants format' });
            }
            
            if (!name || !description || !variants || variants.length === 0) {
                console.log("Validation Failed: Missing required fields");
                return res.status(400).json({
                    success: false,
                    message: 'Missing required fields (name, description, variants)'
                });
            }

            // Sold in option combinations (Type × Pack …): its own rules, in the service
            if (req.body.options) {
                let options;
                try {
                    options = JSON.parse(req.body.options);
                } catch {
                    return res.status(400).json({ success: false, message: 'Invalid options format' });
                }
                const product = await adminProductService.createOptionProduct({ name, description }, req.files, options, variants);
                res.locals.audit = {
                    targetId: product._id,
                    targetLabel: product.name,
                    details: { options: product.options, combinations: product.variants.length }
                };
                return res.status(201).json({ success: true, message: 'Product created successfully', data: product });
            }

            // Validate each variant and enforce max 3 images per variant
            for (let i = 0; i < variants.length; i++) {
                const v = variants[i];
                if (!v.variantName || !v.size || !v.price) {
                    console.log(`Validation Failed: Variant ${i} missing fields`);
                    return res.status(400).json({ success: false, message: 'Variant missing required fields (variantName, size, price)' });
                }

                // Count images for this specific variant
                const variantImages = req.files ? req.files.filter(f => f.fieldname === `images_${i}`) : [];
                if (variantImages.length === 0) {
                    console.log(`Validation Failed: No images for variant ${i}`);
                    return res.status(400).json({ success: false, message: `At least one image is required for variant: ${v.variantName}` });
                }
                if (variantImages.length > 3) {
                    console.log(`Validation Failed: Too many images for variant ${i}`);
                    return res.status(400).json({ success: false, message: `Maximum 3 images allowed per variant. Check variant: ${v.variantName}` });
                }
            }

            const newProduct = await adminProductService.createProduct(req.body, req.files, variants);

            return res.status(201).json({
                success: true,
                message: 'Product created successfully',
                data: newProduct
            });

        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async getAllProducts(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';

            const products = await adminProductService.getAllProducts(page, limit, search);
            
            return res.status(200).json({
                success: true,
                message: 'Products retrieved successfully',
                data: products.data,
                pagination: {
                    total: products.total,
                    page: products.page,
                    limit: products.limit,
                    totalPages: products.totalPages
                }
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async getProduct(req, res) {
        try {
            const product = await adminProductService.getProduct(req.params.id);
            return res.status(200).json({ success: true, message: 'Product retrieved successfully', data: product });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    // Multipart: `variant` (JSON) + optional `images`
    async addVariant(req, res) {
        try {
            let variant;
            try {
                variant = JSON.parse(req.body.variant);
                if (!variant || typeof variant !== 'object') throw new Error('not an object');
            } catch {
                return res.status(400).json({ success: false, message: 'Invalid variant format' });
            }
            const product = await adminProductService.addVariant(req.params.id, variant, req.files);
            res.locals.audit = { targetLabel: product.name, details: { variant } };
            return res.status(201).json({ success: true, message: 'Combination added', data: product });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async updateProductStatus(req, res) {
        try {
            const { id } = req.params;
            const { isActive } = req.body;
            
            const updatedProduct = await adminProductService.updateProductStatus(id, isActive);
            
            return res.status(200).json({
                success: true,
                message: 'Product status updated successfully',
                data: updatedProduct
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async updateProductShipping(req, res) {
        try {
            const product = await adminProductService.updateProductShipping(req.params.id, req.body.chargesShipping);
            res.locals.audit = { targetLabel: product.name, details: { chargesShipping: product.chargesShipping } };
            return res.status(200).json({
                success: true,
                message: product.chargesShipping ? 'Shipping fee turned on for this product' : 'Shipping fee turned off for this product',
                data: product
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async updateVariant(req, res) {
        try {
            const { id, variantId } = req.params;
            const { name, price, stock, size, isActive, existingImages, contents, pieces, mrp, sku, note } = req.body;
            
            const variantImages = req.files ? req.files.filter(f => f.fieldname === 'images') : [];

            let parsedExistingImages;
            if (existingImages !== undefined) {
                try {
                    parsedExistingImages = JSON.parse(existingImages);
                } catch {
                    return res.status(400).json({ success: false, message: 'Invalid existingImages format' });
                }
                if (!Array.isArray(parsedExistingImages)) {
                    return res.status(400).json({ success: false, message: 'Invalid existingImages format' });
                }
            }
            
            const variantData = {
                ...(name && { name }),
                ...(price !== undefined && { price: Number(price) }),
                ...(stock !== undefined && { stock: Number(stock) }),
                ...(size && { size }),
                // Optional fields: sent empty = cleared
                ...(contents !== undefined && { contents }),
                ...(pieces !== undefined && { pieces }),
                ...(mrp !== undefined && { mrp }),
                ...(sku !== undefined && { sku }),
                ...(note !== undefined && { note }),
                ...(isActive !== undefined && { isActive: isActive === 'true' || isActive === true }),
                ...(parsedExistingImages !== undefined && { existingImages: parsedExistingImages })
            };
            
            const updatedProduct = await adminProductService.updateVariant(id, variantId, variantData, variantImages);
            
            return res.status(200).json({
                success: true,
                message: 'Variant updated successfully',
                data: updatedProduct
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }
}

module.exports = new AdminProductController();
