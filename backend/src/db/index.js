const { Pool, types } = require('pg');
const env = require('../config/envValidation');

// numeric (rupee amounts) and bigint (paise, COUNT(*)) come back as JS numbers instead of strings. Paise and counts
// stay far below Number.MAX_SAFE_INTEGER.
types.setTypeParser(types.builtins.NUMERIC, (value) => (value === null ? null : parseFloat(value)));
types.setTypeParser(types.builtins.INT8, (value) => (value === null ? null : parseInt(value, 10)));

// Connection: DATABASE_URL, or the standard PGHOST / PGPORT / PGUSER / PGPASSWORD / PGDATABASE variables
// (handy in Docker, where a password with special characters would need URL-encoding)
const pool = new Pool({
    ...(env.DATABASE_URL && { connectionString: env.DATABASE_URL }),
    max: env.DB_POOL_MAX,
    idleTimeoutMillis: 30 * 1000,
    connectionTimeoutMillis: 10 * 1000,
    // Never let one runaway query hold a connection forever
    statement_timeout: 30 * 1000,
    application_name: 'carensafe-backend',
    ...(env.DB_SSL && { ssl: { rejectUnauthorized: env.DB_SSL_REJECT_UNAUTHORIZED } })
});

pool.on('error', (error) => {
    // An idle client lost its connection; the pool replaces it
    console.error('[Postgres] idle client error:', error.message);
});

// Runs on the transaction client when given (repositories receive it as `session`), else on the pool
const query = (text, params = [], session = null) => (session || pool).query(text, params);

// SQLSTATE codes
const UNIQUE_VIOLATION = '23505';
const SERIALIZATION_FAILURE = '40001';
const DEADLOCK_DETECTED = '40P01';
const RETRYABLE = new Set([SERIALIZATION_FAILURE, DEADLOCK_DETECTED]);
const MAX_TRANSACTION_ATTEMPTS = 5;

// A duplicate key, optionally on one specific constraint / unique index
const isUniqueViolation = (error, constraint) =>
    error?.code === UNIQUE_VIOLATION && (!constraint || error.constraint === constraint);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Runs `work(client)` in one REPEATABLE READ transaction (a consistent snapshot, like the MongoDB transactions this
 * replaces). A concurrent change to a row it writes aborts it with a serialization failure; the whole callback is
 * then retried, so `work` must be safe to re-run: read everything it needs inside, through the client, and never
 * call external APIs (Razorpay) inside it. Every repository call inside must receive the client.
 */
const ISOLATION_LEVELS = { 'REPEATABLE READ': 'REPEATABLE READ', 'READ COMMITTED': 'READ COMMITTED' };

// isolation 'READ COMMITTED': for work serialized by an explicit lock (e.g. the network tree), where each statement
// must see what the previous lock holder committed
const withTransaction = async (work, { isolation = 'REPEATABLE READ' } = {}) => {
    const level = ISOLATION_LEVELS[isolation];
    if (!level) throw new Error(`Unknown isolation level: ${isolation}`);
    for (let attempt = 1; ; attempt++) {
        const client = await pool.connect();
        let released = false;
        try {
            await client.query(`BEGIN ISOLATION LEVEL ${level}`);
            const result = await work(client);
            await client.query('COMMIT');
            return result;
        } catch (error) {
            try {
                await client.query('ROLLBACK');
            } catch (rollbackError) {
                // The connection is broken: drop it from the pool instead of reusing it
                client.release(rollbackError);
                released = true;
            }
            if (RETRYABLE.has(error.code) && attempt < MAX_TRANSACTION_ATTEMPTS) {
                await wait(Math.floor(Math.random() * 20 * attempt));
                continue;
            }
            throw error;
        } finally {
            if (!released) client.release();
        }
    }
};

const close = () => pool.end();

module.exports = { pool, query, withTransaction, isUniqueViolation, close };
