const { query } = require('../../db');
const { compact, paginated, offsetOf } = require('../../db/helpers');

const toWallet = (row) =>
    row ? { _id: row.id, user: row.user_id, balance: row.balance, createdAt: row.created_at, updatedAt: row.updated_at } : null;

const toTransaction = (row) =>
    row
        ? compact({
            _id: row.id,
            user: row.user_id,
            type: row.type,
            amount: row.amount,
            source: row.source,
            // Lists join the order number in (what the old populate('order', 'orderNumber') returned)
            order: row.order_id ? (row.order_number !== undefined ? { _id: row.order_id, orderNumber: row.order_number } : row.order_id) : null,
            orderItem: row.order_item_id,
            description: row.description,
            balanceAfter: row.balance_after,
            status: row.status,
            idempotencyKey: row.idempotency_key,
            createdAt: row.created_at,
            updatedAt: row.updated_at
        })
        : null;

// Wallets and their transactions (amounts in paise). Every method can join the caller's transaction (`session`).
class WalletRepository {
    async findByUser(userId, session) {
        const { rows } = await query('SELECT * FROM wallets WHERE user_id = $1', [String(userId)], session);
        return toWallet(rows[0]);
    }

    // Creates the wallet on first use (balance 0)
    async findOrCreate(userId, session) {
        await query('INSERT INTO wallets (user_id) VALUES ($1) ON CONFLICT (user_id) DO NOTHING', [String(userId)], session);
        return this.findByUser(userId, session);
    }

    // Upserts, so the first credit creates the wallet
    async incrementBalance(userId, amount, session) {
        const { rows } = await query(
            `INSERT INTO wallets (user_id, balance) VALUES ($1, $2)
             ON CONFLICT (user_id) DO UPDATE SET balance = wallets.balance + EXCLUDED.balance
             RETURNING *`,
            [String(userId), amount],
            session
        );
        return toWallet(rows[0]);
    }

    // Only while the balance covers it; null otherwise
    async decrementBalance(userId, amount, session) {
        const { rows } = await query(
            'UPDATE wallets SET balance = balance - $2 WHERE user_id = $1 AND balance >= $2 RETURNING *',
            [String(userId), amount],
            session
        );
        return toWallet(rows[0]);
    }

    async findTransactionByKey(idempotencyKey, session) {
        const { rows } = await query('SELECT * FROM wallet_transactions WHERE idempotency_key = $1', [idempotencyKey], session);
        return toTransaction(rows[0]);
    }

    // A second transaction with the same key fails with a unique violation (wallet_transactions_idempotency_key_key)
    async createTransaction(data, session) {
        const { rows } = await query(
            `INSERT INTO wallet_transactions
                (user_id, type, amount, source, order_id, order_item_id, description, balance_after, status, idempotency_key)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
             RETURNING *`,
            [
                String(data.user),
                data.type,
                data.amount,
                data.source,
                data.order ? String(data.order) : null,
                data.orderItem ? String(data.orderItem) : null,
                data.description || null,
                data.balanceAfter,
                data.status || 'completed',
                data.idempotencyKey
            ],
            session
        );
        return toTransaction(rows[0]);
    }

    // Newest first, with each transaction's order number. filters: { userId, type: 'credit' | 'debit' | undefined }
    async findTransactionsPaginated({ userId, type }, page = 1, limit = 10) {
        const params = [String(userId)];
        let where = 't.user_id = $1';
        if (type) {
            params.push(type);
            where += ' AND t.type = $2';
        }
        const [list, count] = await Promise.all([
            query(
                `SELECT t.*, o.order_number FROM wallet_transactions t LEFT JOIN orders o ON o.id = t.order_id
                 WHERE ${where} ORDER BY t.created_at DESC, t.id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
                [...params, limit, offsetOf(page, limit)]
            ),
            query(`SELECT count(*) AS total FROM wallet_transactions t WHERE ${where}`, params)
        ]);
        return paginated(list.rows.map(toTransaction), count.rows[0].total, page, limit);
    }
}

module.exports = new WalletRepository();
