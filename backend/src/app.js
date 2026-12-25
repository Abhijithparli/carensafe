const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const env = require('./config/envValidation');
const { globalRateLimiter } = require('./middlewares/rateLimit.middleware');
const { globalErrorHandler } = require('./middlewares/error.middleware');
const { pool } = require('./db');
const { redisClient } = require('./infrastructure/cache/redisClient');

const app = express();

// Only the proxies really in front of the API are trusted for X-Forwarded-For (TRUST_PROXY, default: none). Trusting
// a hop that doesn't exist lets any caller spoof their IP and dodge the per-IP login / OTP rate limits.
app.set('trust proxy', env.TRUST_PROXY);
app.disable('x-powered-by');

// Baseline security headers for a JSON API (no helmet dependency needed for these)
app.use((req, res, next) => {
    res.set({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
        'Cross-Origin-Resource-Policy': 'same-site',
        'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'"
    });
    if (env.IS_PRODUCTION) res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    next();
});

const corsOptions = {
    // Only the website's own origin (FRONTEND_URL). Never hardcode domains here: an origin the project no longer
    // controls could call the API from its own pages. Local Vite origins are only allowed outside production.
    origin: [
        env.FRONTEND_URL,
        ...(env.IS_PRODUCTION ? [] : ['http://localhost:5173', 'http://localhost:5174'])
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With']
};

app.use(cors(corsOptions));

// Razorpay webhook needs the raw body for its signature, so it's mounted before the JSON parser
const razorpayWebhookRoutes = require('./routes/user/payment/razorpayWebhook.routes');
app.use('/api/payments/razorpay/webhook', razorpayWebhookRoutes);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cookieParser());

// Global rate limiting on every /api route (GLOBAL_RATE_LIMIT per IP per 15 minutes)
app.use('/api', globalRateLimiter);

// Liveness / readiness for Docker and load balancers (no rate limit, no auth, no details)
app.get('/health', async (req, res) => {
    try {
        await Promise.all([pool.query('SELECT 1'), redisClient.ping()]);
        res.status(200).json({ status: 'ok' });
    } catch {
        res.status(503).json({ status: 'unavailable' });
    }
});

const authRoutes = require('./routes/user/auth/auth.routes');
const productsRoutes = require('./routes/user/products/products.routes');
const wishlistRoutes = require('./routes/user/wishlist/wishlist.routes');
const cartRoutes = require('./routes/user/cart/cart.routes');
const profileRoutes = require('./routes/user/user/user.routes');
const addressRoutes = require('./routes/user/address/address.routes');
const orderRoutes = require('./routes/user/order/order.routes');
const walletRoutes = require('./routes/user/wallet/wallet.routes');
const paymentRoutes = require('./routes/user/payment/payment.routes');
const contactRoutes = require('./routes/user/contact/contact.routes');
const adminAuthRoutes = require('./routes/admin/admin.auth.routes');
const adminUserRoutes = require('./routes/admin/admin.user.routes');
const adminProductRoutes = require('./routes/admin/admin.product.routes');
const adminOrderRoutes = require('./routes/admin/admin.order.routes');
const adminReportRoutes = require('./routes/admin/admin.report.routes');
const adminNetworkRoutes = require('./routes/admin/admin.network.routes');
const adminBonusRoutes = require('./routes/admin/admin.bonus.routes');
const adminSystemRoutes = require('./routes/admin/admin.system.routes');
const adminAuditRoutes = require('./routes/admin/admin.audit.routes');
const adminSettingsRoutes = require('./routes/admin/admin.settings.routes');
const adminContentRoutes = require('./routes/admin/admin.content.routes');
const adminAuditMiddleware = require('./middlewares/adminAudit.middleware');
const networkRoutes = require('./routes/user/network/network.routes');
const referralRoutes = require('./routes/user/referral/referral.routes');
const storeRoutes = require('./routes/user/store/store.routes');

app.use('/api/user/auth', authRoutes);
app.use('/api/user/products', productsRoutes);
app.use('/api/user/wishlist', wishlistRoutes);
app.use('/api/user/cart', cartRoutes);
app.use('/api/user/profile', profileRoutes);
app.use('/api/user/addresses', addressRoutes);
app.use('/api/user/orders', orderRoutes);
app.use('/api/user/wallet', walletRoutes);
app.use('/api/user/payments', paymentRoutes);
app.use('/api/user/contact', contactRoutes);
// Records every admin operation that changes data (and exports / logins) in the audit log, see config/audit.js
app.use('/api/admin', adminAuditMiddleware);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin/products', adminProductRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin/reports', adminReportRoutes);
app.use('/api/admin/network', adminNetworkRoutes);
app.use('/api/admin/bonus', adminBonusRoutes);
app.use('/api/admin/system', adminSystemRoutes);
app.use('/api/admin/audit', adminAuditRoutes);
app.use('/api/admin/settings', adminSettingsRoutes);
app.use('/api/admin/content', adminContentRoutes);
app.use('/api/user/network', networkRoutes);
app.use('/api/user/referrals', referralRoutes);
app.use('/api/user/store', storeRoutes);

app.use(globalErrorHandler);

module.exports = app;
