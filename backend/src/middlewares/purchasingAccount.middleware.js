// Network (MLM) accounts can shop, but pay online only: their wallet holds level bonuses that admins settle with
// "Mark as paid", so they can't top it up or spend it (checkout refuses wallet payments in orderService). Place after
// authMiddleware on routes network accounts may not use (wallet top-ups).
const NETWORK_PURCHASE_MESSAGE = "Network accounts can't top up the wallet.";

const purchasingAccountOnly = (req, res, next) => {
    if (req.user?.accountType === 'network') {
        return res.status(403).json({ success: false, message: NETWORK_PURCHASE_MESSAGE });
    }
    next();
};

module.exports = { purchasingAccountOnly, NETWORK_PURCHASE_MESSAGE };
