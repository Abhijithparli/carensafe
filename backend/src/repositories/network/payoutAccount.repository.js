const { query } = require('../../db');

// A member's bank details for level-bonus payouts. The encrypted account number is only returned by findEncrypted.
const toAccount = (row) =>
    row ? {
        userId: row.user_id,
        accountHolderName: row.account_holder_name,
        accountNumberLast4: row.account_number_last4,
        ifsc: row.ifsc,
        bankName: row.bank_name,
        branch: row.branch,
        updatedBy: row.updated_by
            ? { _id: row.updated_by, firstName: row.updated_by_first_name, lastName: row.updated_by_last_name }
            : null,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    } : null;

const SELECT = `
    SELECT a.*, u.first_name AS updated_by_first_name, u.last_name AS updated_by_last_name
    FROM member_payout_accounts a
    LEFT JOIN users u ON u.id = a.updated_by`;

class PayoutAccountRepository {
    async findByUser(userId) {
        const { rows } = await query(`${SELECT} WHERE a.user_id = $1`, [String(userId)]);
        return toAccount(rows[0]);
    }

    // { userId: account } for several members (Bonus Payouts list)
    async findByUsers(userIds) {
        if (!userIds.length) return new Map();
        const { rows } = await query(`${SELECT} WHERE a.user_id = ANY($1::text[])`, [userIds.map(String)]);
        return new Map(rows.map((row) => [row.user_id, toAccount(row)]));
    }

    async findEncrypted(userId) {
        const { rows } = await query('SELECT account_number_encrypted FROM member_payout_accounts WHERE user_id = $1', [String(userId)]);
        return rows[0]?.account_number_encrypted || null;
    }

    // Creates or replaces the member's details
    async upsert(userId, { accountHolderName, accountNumberEncrypted, accountNumberLast4, ifsc, bankName, branch }, adminId) {
        await query(
            `INSERT INTO member_payout_accounts
                 (user_id, account_holder_name, account_number_encrypted, account_number_last4, ifsc, bank_name, branch, updated_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             ON CONFLICT (user_id) DO UPDATE SET
                 account_holder_name = EXCLUDED.account_holder_name,
                 account_number_encrypted = EXCLUDED.account_number_encrypted,
                 account_number_last4 = EXCLUDED.account_number_last4,
                 ifsc = EXCLUDED.ifsc,
                 bank_name = EXCLUDED.bank_name,
                 branch = EXCLUDED.branch,
                 updated_by = EXCLUDED.updated_by`,
            [String(userId), accountHolderName, accountNumberEncrypted, accountNumberLast4, ifsc, bankName, branch, String(adminId)]
        );
        return this.findByUser(userId);
    }

    // true if there was something to delete
    async remove(userId) {
        const { rowCount } = await query('DELETE FROM member_payout_accounts WHERE user_id = $1', [String(userId)]);
        return rowCount > 0;
    }
}

module.exports = new PayoutAccountRepository();
