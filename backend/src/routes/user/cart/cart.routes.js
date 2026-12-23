const express = require('express');
const router = express.Router();
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const cartController = require('../../../controllers/user/cart/cart.controller');
const authMiddleware = require('../../../middlewares/auth.middleware');
const {
    validateAddCartItem,
    validateUpdateCartItem,
    validateCartItemId,
    validateGuestCart
} = require('../../../middlewares/cart.validation');

const limiter = (name, limit, keyOf) =>
    rateLimit({
        windowMs: 60 * 1000,
        limit,
        keyGenerator: (req) => `${name}:${keyOf(req)}`,
        message: { success: false, message: 'Too many requests. Please wait a minute.' },
        standardHeaders: true,
        legacyHeaders: false
    });

// Guest carts live in the browser: these build the cart page from them (no login), 60 / 30 a minute per IP
const guestCartLimiter = limiter('guest-cart', 60, (req) => ipKeyGenerator(req.ip));
const guestRecommendationsLimiter = limiter('guest-cart-recs', 30, (req) => ipKeyGenerator(req.ip));
// Merging a guest cart after login: 10 a minute per account
const mergeLimiter = limiter('cart-merge', 10, (req) => req.user.userId);

router.post('/guest', guestCartLimiter, validateGuestCart, (req, res) => cartController.previewGuestCart(req, res));
router.post('/guest/recommendations', guestRecommendationsLimiter, validateGuestCart, (req, res) =>
    cartController.getGuestRecommendations(req, res)
);

// Every other cart endpoint belongs to the logged-in user (req.user.userId)
router.post('/merge', authMiddleware, mergeLimiter, validateGuestCart, (req, res) => cartController.mergeGuestCart(req, res));
router.get('/', authMiddleware, (req, res) => cartController.getCart(req, res));
router.get('/count', authMiddleware, (req, res) => cartController.getCount(req, res));
router.get('/recommendations', authMiddleware, (req, res) => cartController.getRecommendations(req, res));
router.post('/items', authMiddleware, validateAddCartItem, (req, res) => cartController.addItem(req, res));
router.patch('/items/:itemId', authMiddleware, validateCartItemId, validateUpdateCartItem, (req, res) =>
    cartController.updateItem(req, res)
);
router.delete('/items/:itemId', authMiddleware, validateCartItemId, (req, res) => cartController.removeItem(req, res));
router.post('/items/:itemId/move-to-wishlist', authMiddleware, validateCartItemId, (req, res) =>
    cartController.moveToWishlist(req, res)
);
router.delete('/', authMiddleware, (req, res) => cartController.clearCart(req, res));

module.exports = router;
