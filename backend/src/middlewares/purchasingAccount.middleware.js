// Network (MLM) accounts can log in to see their network but can't purchase yet. Place after authMiddleware on every
// route that buys or prepares a purchase (cart writes, checkout, payment retries, wallet top-ups).
const NETWORK_PURCHASE_MESSAGE = "Network accounts can't place orders yet.";

const purchasingAccountOnly = (req, res, next) => {
    if (req.user?.accountType === 'network') {
        return res.status(403).json({ success: false, message: NETWORK_PURCHASE_MESSAGE });
    }
    next();
};

module.exports = { purchasingAccountOnly, NETWORK_PURCHASE_MESSAGE };
