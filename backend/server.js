const env = require('./src/config/envValidation');
const db = require('./src/db');
const { runMigrations } = require('./src/db/migrate');
const app = require('./src/app');
const { redisClient } = require('./src/infrastructure/cache/redisClient');
const { startPaymentJobs } = require('./src/jobs/payment.jobs');

const PORT = env.PORT;

let server;

async function startServer() {
    try {
        console.log('Connecting to PostgreSQL...');
        await db.query('SELECT 1');
        console.log('PostgreSQL connected successfully');

        if (env.DB_MIGRATE_ON_START) await runMigrations();
        console.log(`Razorpay mode: ${env.RAZORPAY_MODE} · refunds to: ${env.REFUND_DESTINATION} · webhook: ${env.RAZORPAY_WEBHOOK_SECRET ? 'on' : 'off'}`);
        if (!(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET)) {
            console.warn('[Uploads] Cloudinary keys are missing: adding products and profile photos will fail until CLOUDINARY_* is set.');
        }

        if (env.ALLOW_TEST_RESET) {
            console.warn('[Test reset] ALLOW_TEST_RESET is on: admins can delete every non-admin account from Admin › Test reset.');
        }

        console.log('Connecting to Redis...');
        await redisClient.connect();
        console.log('Redis connected successfully');

        startPaymentJobs();

        // Express 5 passes listen errors (e.g. EADDRINUSE) to this callback instead of throwing
        server = app.listen(PORT, (error) => {
            if (error) {
                console.error(`Failed to start CareNSafe server on port ${PORT}:`, error.message);
                process.exit(1);
            }
            console.log(`CareNSafe server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start CareNSafe server:', error.message);
        process.exit(1);
    }
}

// docker stop / Ctrl+C: stop taking requests, let running ones finish, then close the database and Redis
let shuttingDown = false;
async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received, shutting down...`);
    const forceExit = setTimeout(() => process.exit(1), 10 * 1000);
    forceExit.unref();
    try {
        if (server) await new Promise((resolve) => server.close(resolve));
        await Promise.allSettled([db.close(), redisClient.quit()]);
    } finally {
        process.exit(0);
    }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

startServer();
