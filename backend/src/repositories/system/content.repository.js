const { query } = require('../../db');

const toContent = (row) => ({ key: row.key, value: row.value, updatedAt: row.updated_at });

// Edited website sections (migration 014): one row per section key
class ContentRepository {
    async findAll(session) {
        const { rows } = await query('SELECT key, value, updated_at FROM site_content ORDER BY key', [], session);
        return rows.map(toContent);
    }

    async save(key, value, session) {
        const { rows } = await query(
            `INSERT INTO site_content (key, value) VALUES ($1, $2::jsonb)
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value
             RETURNING key, value, updated_at`,
            [key, JSON.stringify(value)],
            session
        );
        return toContent(rows[0]);
    }

    async remove(key, session) {
        const { rowCount } = await query('DELETE FROM site_content WHERE key = $1', [key], session);
        return rowCount > 0;
    }
}

module.exports = new ContentRepository();
