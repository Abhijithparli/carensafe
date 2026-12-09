const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { pool } = require('./index');

const MIGRATIONS_DIR = path.join(__dirname, '..', '..', 'migrations');
// Any constant: only one process applies migrations at a time (several API instances may start together)
const MIGRATION_LOCK_ID = 727_150_001;

/**
 * Applies every migrations/NNN_name.sql not applied yet, in name order, each in its own transaction, and records it
 * in schema_migrations. A migration that was already applied is never run again; an edited one is reported.
 */
const runMigrations = async ({ log = console.log } = {}) => {
    const client = await pool.connect();
    try {
        await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK_ID]);
        await client.query(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                name        text PRIMARY KEY,
                checksum    text NOT NULL,
                applied_at  timestamptz NOT NULL DEFAULT now()
            )
        `);

        const { rows } = await client.query('SELECT name, checksum FROM schema_migrations');
        const applied = new Map(rows.map((row) => [row.name, row.checksum]));
        const files = fs.readdirSync(MIGRATIONS_DIR).filter((file) => /^\d+_.+\.sql$/.test(file)).sort();
        let count = 0;

        for (const file of files) {
            const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
            const checksum = crypto.createHash('sha256').update(sql).digest('hex');
            if (applied.has(file)) {
                if (applied.get(file) !== checksum) {
                    log(`[Migrations] WARNING: ${file} changed after it was applied (add a new migration instead)`);
                }
                continue;
            }
            await client.query('BEGIN');
            try {
                await client.query(sql);
                await client.query('INSERT INTO schema_migrations (name, checksum) VALUES ($1, $2)', [file, checksum]);
                await client.query('COMMIT');
            } catch (error) {
                await client.query('ROLLBACK');
                throw new Error(`Migration ${file} failed: ${error.message}`);
            }
            log(`[Migrations] applied ${file}`);
            count++;
        }
        if (count === 0) log('[Migrations] database schema is up to date');
        return count;
    } finally {
        await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK_ID]).catch(() => {});
        client.release();
    }
};

module.exports = { runMigrations };
