const wishlistService = require('../../../services/user/wishlist/wishlist.service');
const cartService = require('../../../services/user/cart/cart.service');
const { publicMessage } = require('../../../utils/publicError');

const DEFAULT_LIMIT = 12;

class WishlistController {
    async getWishlist(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || DEFAULT_LIMIT;

            const wishlist = await wishlistService.getWishlist(req.user.userId, page, limit);
            return res.status(200).json({
                success: true,
                message: 'Wishlist retrieved successfully',
                data: wishlist.data,
                pagination: {
                    total: wishlist.total,
                    page: wishlist.page,
                    limit: wishlist.limit,
                    totalPages: wishlist.totalPages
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

    async getWishlistIds(req, res) {
        try {
            const keys = await wishlistService.getWishlistKeys(req.user.userId);
            return res.status(200).json({
                success: true,
                message: 'Wishlist ids retrieved successfully',
                data: keys
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async addToWishlist(req, res) {
        try {
            const { productId, variantId } = req.body;
            const item = await wishlistService.addToWishlist(req.user.userId, productId, variantId);
            return res.status(201).json({
                success: true,
                message: 'Added to wishlist',
                data: item
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async removeItem(req, res) {
        try {
            await wishlistService.removeItem(req.user.userId, req.params.itemId);
            return res.status(200).json({
                success: true,
                message: 'Removed from wishlist',
                data: { itemId: req.params.itemId }
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    // Adds one of the saved variant to the cart, then removes only that wishlist item
    async moveToCart(req, res) {
        try {
            const result = await cartService.moveFromWishlist(req.user.userId, req.params.itemId);
            return res.status(200).json({
                success: true,
                message: 'Moved to cart',
                data: result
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

module.exports = new WishlistController();
