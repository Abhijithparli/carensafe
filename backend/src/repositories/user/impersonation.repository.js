const { query } = require('../../db');

const toImpersonation = (row) => ({
    _id: row.id,
    adminId: row.admin_id,
    adminName: row.admin_name,
    adminEmail: row.admin_email,
    userId: row.user_id,
    userEmail: row.user_email,
    ip: row.ip,
    expiresAt: row.expires_at,
    createdAt: row.created_at
});

/**
 * "View as customer" audit log (admin_impersonations). Append-only: rows are written when a session starts and never
 * changed.
 */
class ImpersonationRepository {
    async create({ admin, user, ip, userAgent, expiresAt }) {
        const { rows } = await query(
            `INSERT INTO admin_impersonations (admin_id, admin_name, admin_email, user_id, user_email, ip, user_agent, expires_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
            [
                String(admin._id),
                [admin.firstName, admin.lastName].filter(Boolean).join(' '),
                admin.email,
                String(user._id),
                user.email,
                ip || null,
                userAgent ? String(userAgent).slice(0, 500) : null,
                expiresAt
            ]
        );
        return toImpersonation(rows[0]);
    }

    // Most recent sessions for one customer, newest first
    async findRecentForUser(userId, limit = 5) {
        const { rows } = await query(
            'SELECT * FROM admin_impersonations WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT $2',
            [String(userId), limit]
        );
        return rows.map(toImpersonation);
    }
}

module.exports = new ImpersonationRepository();
