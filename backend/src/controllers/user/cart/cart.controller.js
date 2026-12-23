const cartService = require('../../../services/user/cart/cart.service');
const { publicMessage } = require('../../../utils/publicError');

class CartController {
    async getCart(req, res) {
        try {
            const cart = await cartService.getCart(req.user.userId);
            return res.status(200).json({
                success: true,
                message: 'Cart retrieved successfully',
                data: cart
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    // POST /api/user/cart/guest { items } (no login): a guest's cart from live product data
    async previewGuestCart(req, res) {
        try {
            const cart = await cartService.previewGuestCart(req.body.items);
            return res.status(200).json({ success: true, message: 'Cart retrieved successfully', data: cart });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }

    // POST /api/user/cart/guest/recommendations { items } (no login)
    async getGuestRecommendations(req, res) {
        try {
            const products = await cartService.getGuestRecommendations(req.body.items);
            return res.status(200).json({ success: true, message: 'Recommendations retrieved successfully', data: products });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }

    // POST /api/user/cart/merge { items }: the guest cart joins the logged-in account's cart
    async mergeGuestCart(req, res) {
        try {
            const result = await cartService.mergeGuestCart(req.user.userId, req.body.items);
            return res.status(200).json({ success: true, message: 'Cart merged successfully', data: result });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }

    async getCount(req, res) {
        try {
            const count = await cartService.getCount(req.user.userId);
            return res.status(200).json({
                success: true,
                message: 'Cart count retrieved successfully',
                data: { count }
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async getRecommendations(req, res) {
        try {
            const products = await cartService.getRecommendations(req.user.userId);
            return res.status(200).json({
                success: true,
                message: 'Recommendations retrieved successfully',
                data: products
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async addItem(req, res) {
        try {
            const { productId, variantId, quantity } = req.body;
            const result = await cartService.addItem(req.user.userId, productId, variantId, quantity);
            return res.status(201).json({
                success: true,
                message: 'Added to cart',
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

    async updateItem(req, res) {
        try {
            const cart = await cartService.updateQuantity(req.user.userId, req.params.itemId, req.body.quantity);
            return res.status(200).json({
                success: true,
                message: 'Cart updated',
                data: cart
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
            const cart = await cartService.removeItem(req.user.userId, req.params.itemId);
            return res.status(200).json({
                success: true,
                message: 'Removed from cart',
                data: cart
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async clearCart(req, res) {
        try {
            const cart = await cartService.clearCart(req.user.userId);
            return res.status(200).json({
                success: true,
                message: 'Cart cleared',
                data: cart
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async moveToWishlist(req, res) {
        try {
            const cart = await cartService.moveToWishlist(req.user.userId, req.params.itemId);
            return res.status(200).json({
                success: true,
                message: 'Moved to wishlist',
                data: cart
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

module.exports = new CartController();
