/**
 * Applies pending migrations/*.sql to the database in DATABASE_URL (or PG* variables).
 *   npm run db:migrate
 * The server also does this on start unless DB_MIGRATE_ON_START=false.
 */
require('../src/config/envValidation');
const db = require('../src/db');
const { runMigrations } = require('../src/db/migrate');

runMigrations()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => db.close());
