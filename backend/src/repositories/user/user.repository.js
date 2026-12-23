const { query } = require('../../db');
const { compact, containsPattern, paginated, offsetOf, buildSet } = require('../../db/helpers');

const COLUMNS = {
    firstName: 'first_name',
    lastName: 'last_name',
    email: 'email',
    password: 'password',
    googleId: 'google_id',
    authProvider: 'auth_provider',
    phone: 'phone',
    isBlocked: 'is_blocked',
    avatarUrl: 'avatar_url',
    avatarPublicId: 'avatar_public_id',
    isAdmin: 'is_admin',
    tokensValidAfter: 'tokens_valid_after',
    // 'customer' | 'network' (network accounts can log in but not purchase yet)
    accountType: 'account_type'
};

// Full user (internal use only: includes the password hash)
const toUser = (row) =>
    row
        ? compact({
            _id: row.id,
            firstName: row.first_name,
            lastName: row.last_name,
            email: row.email,
            password: row.password,
            googleId: row.google_id,
            authProvider: row.auth_provider,
            phone: row.phone,
            isBlocked: row.is_blocked,
            avatarUrl: row.avatar_url,
            avatarPublicId: row.avatar_public_id,
            isAdmin: row.is_admin,
            tokensValidAfter: row.tokens_valid_after,
            accountType: row.account_type,
            referralCode: row.referral_code,
            referredBy: row.referred_by,
            referredAt: row.referred_at,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        })
        : null;

// What the admin panel may see of a customer: an explicit allowlist (never the password hash, Google id, session data)
const SAFE_COLUMNS = 'id, first_name, last_name, email, phone, auth_provider, is_blocked, avatar_url, is_admin, account_type, created_at, updated_at';
const toSafeUser = (row) =>
    row
        ? compact({
            _id: row.id,
            firstName: row.first_name,
            lastName: row.last_name,
            email: row.email,
            phone: row.phone,
            authProvider: row.auth_provider,
            isBlocked: row.is_blocked,
            avatarUrl: row.avatar_url,
            isAdmin: row.is_admin,
            accountType: row.account_type,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        })
        : null;

class UserRepository {
    // Inside a transaction when `session` is given. A taken email fails with a unique violation on users_email_key.
    async create(userData, session) {
        const data = { ...userData, email: userData.email?.trim().toLowerCase() };
        const fields = Object.keys(COLUMNS).filter((field) => data[field] !== undefined);
        const columns = fields.map((field) => COLUMNS[field]);
        const params = fields.map((field) => data[field]);
        const { rows } = await query(
            `INSERT INTO users (${columns.join(', ')}) VALUES (${params.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
            params,
            session
        );
        return toUser(rows[0]);
    }

    async findById(userId) {
        const { rows } = await query('SELECT * FROM users WHERE id = $1', [String(userId)]);
        return toUser(rows[0]);
    }

    async findByEmail(email) {
        const { rows } = await query('SELECT * FROM users WHERE email = $1', [String(email).trim().toLowerCase()]);
        return toUser(rows[0]);
    }

    // Only what the user / admin auth middleware need on every request
    async findStatusById(userId) {
        const { rows } = await query('SELECT id, is_blocked, is_admin, tokens_valid_after, account_type FROM users WHERE id = $1', [String(userId)]);
        const row = rows[0];
        return row
            ? { _id: row.id, isBlocked: row.is_blocked, isAdmin: row.is_admin, tokensValidAfter: row.tokens_valid_after, accountType: row.account_type }
            : null;
    }

    // Ends every session issued before `date` (see tokens_valid_after)
    async revokeTokensBefore(userId, date) {
        await query('UPDATE users SET tokens_valid_after = $2 WHERE id = $1', [String(userId), date]);
    }

    async findByGoogleId(googleId) {
        const { rows } = await query('SELECT * FROM users WHERE google_id = $1', [googleId]);
        return toUser(rows[0]);
    }

    // Customers (never admins) for the admin panel, newest first; search: first / last name or email (literal text).
    // Each row also carries its network placement: inNetwork + sponsor { _id, firstName, lastName } (null at the top / outside).
    async findCustomers({ search = '' } = {}, page = 1, limit = 10) {
        const params = [];
        let where = 'NOT u.is_admin';
        const text = search.trim();
        if (text) {
            params.push(containsPattern(text));
            where += ` AND (u.first_name ILIKE $1 OR u.last_name ILIKE $1 OR u.email ILIKE $1)`;
        }
        const columns = SAFE_COLUMNS.split(', ').map((column) => `u.${column}`).join(', ');
        const [list, count] = await Promise.all([
            query(
                `SELECT ${columns}, (m.user_id IS NOT NULL) AS in_network,
                        s.id AS sponsor_id, s.first_name AS sponsor_first_name, s.last_name AS sponsor_last_name
                 FROM users u
                 LEFT JOIN network_members m ON m.user_id = u.id
                 LEFT JOIN users s ON s.id = m.parent_user_id
                 WHERE ${where} ORDER BY u.created_at DESC, u.id DESC
                 LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
                [...params, limit, offsetOf(page, limit)]
            ),
            query(`SELECT count(*) AS total FROM users u WHERE ${where}`, params)
        ]);
        const rows = list.rows.map((row) => ({
            ...toSafeUser(row),
            inNetwork: row.in_network,
            sponsor: row.sponsor_id ? { _id: row.sponsor_id, firstName: row.sponsor_first_name, lastName: row.sponsor_last_name } : null
        }));
        return paginated(rows, count.rows[0].total, page, limit);
    }

    async updateById(userId, updateData) {
        const params = [String(userId)];
        const data = updateData.email ? { ...updateData, email: updateData.email.trim().toLowerCase() } : updateData;
        const assignments = buildSet(data, COLUMNS, params);
        if (assignments.length === 0) return this.findById(userId);
        const { rows } = await query(`UPDATE users SET ${assignments.join(', ')} WHERE id = $1 RETURNING *`, params);
        return toUser(rows[0]);
    }

    // Admin panel: block / unblock, returning only safe fields
    async updateBlockStatus(userId, isBlocked) {
        const { rows } = await query(`UPDATE users SET is_blocked = $2 WHERE id = $1 RETURNING ${SAFE_COLUMNS}`, [String(userId), isBlocked]);
        return toSafeUser(rows[0]);
    }

    // Admin panel: one account, safe fields only
    async findSafeById(userId) {
        const { rows } = await query(`SELECT ${SAFE_COLUMNS} FROM users WHERE id = $1`, [String(userId)]);
        return toSafeUser(rows[0]);
    }

    // Admin panel: edit details (firstName / lastName / phone / email), returning only safe fields
    async updateDetails(userId, data) {
        const allowed = { firstName: COLUMNS.firstName, lastName: COLUMNS.lastName, phone: COLUMNS.phone, email: COLUMNS.email };
        const params = [String(userId)];
        const assignments = buildSet(data, allowed, params);
        if (assignments.length === 0) return this.findSafeById(userId);
        const { rows } = await query(`UPDATE users SET ${assignments.join(', ')} WHERE id = $1 RETURNING ${SAFE_COLUMNS}`, params);
        return toSafeUser(rows[0]);
    }

    // New customer accounts (admins excluded) created in [start, end)
    async countCustomersCreatedBetween(start, end) {
        const { rows } = await query(
            'SELECT count(*) AS total FROM users WHERE NOT is_admin AND created_at >= $1 AND created_at < $2',
            [start, end]
        );
        return rows[0].total;
    }

    // ── Referrals ──

    async findByReferralCode(code, session) {
        const { rows } = await query('SELECT * FROM users WHERE referral_code = $1', [code], session);
        return toUser(rows[0]);
    }

    // Sets the code only if the user has none yet; returns the user's code either way. A code taken by someone else
    // fails with a unique violation on users_referral_code_key (the caller retries with a new one).
    async setReferralCodeIfMissing(userId, code) {
        const { rows } = await query(
            `UPDATE users SET referral_code = COALESCE(referral_code, $2) WHERE id = $1 RETURNING referral_code`,
            [String(userId), code]
        );
        return rows[0]?.referral_code || null;
    }

    // Replaces the user's code (a code taken by someone else fails with a unique violation on users_referral_code_key)
    async setReferralCode(userId, code) {
        const { rows } = await query('UPDATE users SET referral_code = $2 WHERE id = $1 RETURNING referral_code', [String(userId), code]);
        return rows[0]?.referral_code || null;
    }

    // Records who referred a new account (only once; never the account itself). true if it was recorded.
    async setReferredBy(userId, referrerId, session) {
        const { rowCount } = await query(
            `UPDATE users SET referred_by = $2, referred_at = now() WHERE id = $1 AND referred_by IS NULL AND id <> $2`,
            [String(userId), String(referrerId)],
            session
        );
        return rowCount > 0;
    }

    // What the checkout's referral box needs to know about an account (inside a transaction when `session` is given)
    async findReferralState(userId, session) {
        const { rows } = await query(
            `SELECT u.id, u.is_admin, u.account_type, u.referred_by, r.first_name AS referrer_first_name
             FROM users u LEFT JOIN users r ON r.id = u.referred_by WHERE u.id = $1`,
            [String(userId)],
            session
        );
        const row = rows[0];
        return row
            ? { _id: row.id, isAdmin: row.is_admin, accountType: row.account_type, referredBy: row.referred_by, referrerFirstName: row.referrer_first_name || null }
            : null;
    }

    async countReferrals(userId) {
        const { rows } = await query('SELECT count(*) AS total FROM users WHERE referred_by = $1', [String(userId)]);
        return rows[0].total;
    }

    async existsByEmail(email) {
        const { rows } = await query('SELECT 1 FROM users WHERE email = $1', [String(email).trim().toLowerCase()]);
        return rows.length > 0;
    }
}

module.exports = new UserRepository();
module.exports.toSafeUser = toSafeUser;
