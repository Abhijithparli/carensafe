const { query } = require('../../db');
const { compact } = require('../../db/helpers');

const toAttempt = (row) =>
    compact({
        paymentId: row.razorpay_payment_id,
        status: row.status,
        method: row.method,
        errorCode: row.error_code,
        errorDescription: row.error_description,
        errorReason: row.error_reason,
        errorSource: row.error_source,
        errorStep: row.error_step,
        at: row.at
    });

const toRefund = (row) =>
    compact({
        key: row.key,
        razorpayPaymentId: row.razorpay_payment_id,
        refundId: row.refund_id,
        amount: row.amount,
        status: row.status,
        destination: row.destination,
        reason: row.reason,
        tries: row.tries,
        lastError: row.last_error,
        at: row.at,
        processedAt: row.processed_at
    });

const toPayment = (row, attempts = [], refunds = []) =>
    compact({
        _id: row.id,
        user: row.user_id,
        purpose: row.purpose,
        order: row.order_id,
        walletTransaction: row.wallet_transaction_id,
        amount: row.amount,
        currency: row.currency,
        razorpayOrderId: row.razorpay_order_id,
        razorpayPaymentId: row.razorpay_payment_id,
        status: row.status,
        method: row.method,
        attempts,
        refunds,
        refundedPaise: row.refunded_paise,
        capturedAt: row.captured_at,
        mode: row.mode,
        expiresAt: row.expires_at,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    });

// Payments with their attempts and refunds, keeping the order of `rows`
const withDetails = async (rows, session) => {
    if (rows.length === 0) return [];
    const ids = rows.map((row) => row.id);
    const [attempts, refunds] = await Promise.all([
        query('SELECT * FROM payment_attempts WHERE payment_id = ANY($1::text[]) ORDER BY id', [ids], session),
        query('SELECT * FROM payment_refunds WHERE payment_id = ANY($1::text[]) ORDER BY id', [ids], session)
    ]);
    const group = (list, map) => {
        const byPayment = new Map();
        list.forEach((row) => {
            if (!byPayment.has(row.payment_id)) byPayment.set(row.payment_id, []);
            byPayment.get(row.payment_id).push(map(row));
        });
        return byPayment;
    };
    const attemptsBy = group(attempts.rows, toAttempt);
    const refundsBy = group(refunds.rows, toRefund);
    return rows.map((row) => toPayment(row, attemptsBy.get(row.id) || [], refundsBy.get(row.id) || []));
};

const one = async (sql, params, session) => {
    const { rows } = await query(sql, params, session);
    const [payment] = await withDetails(rows, session);
    return payment || null;
};

// Payments (Razorpay orders: an order's online part or a wallet top-up). Every method can join a transaction.
class PaymentRepository {
    async create(data, session) {
        return one(
            `INSERT INTO payments (user_id, purpose, order_id, amount, currency, razorpay_order_id, status, mode, expires_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [
                String(data.user),
                data.purpose,
                data.order ? String(data.order) : null,
                data.amount,
                data.currency || 'INR',
                data.razorpayOrderId,
                data.status || 'created',
                data.mode,
                data.expiresAt || null
            ],
            session
        );
    }

    findById(paymentId, session) {
        return one('SELECT * FROM payments WHERE id = $1', [String(paymentId)], session);
    }

    findByRazorpayOrderId(razorpayOrderId, session) {
        return one('SELECT * FROM payments WHERE razorpay_order_id = $1', [razorpayOrderId], session);
    }

    findByRazorpayPaymentId(razorpayPaymentId, session) {
        return one('SELECT * FROM payments WHERE razorpay_payment_id = $1', [razorpayPaymentId], session);
    }

    // The payment of an order's online part (the newest, should there ever be more than one)
    findLatestByOrder(orderId, session) {
        return one('SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1', [String(orderId)], session);
    }

    async findByOrder(orderId) {
        const { rows } = await query('SELECT * FROM payments WHERE order_id = $1 ORDER BY created_at DESC, id DESC', [String(orderId)]);
        return withDetails(rows);
    }

    async setStatus(paymentId, status, session) {
        await query('UPDATE payments SET status = $2 WHERE id = $1', [String(paymentId), status], session);
    }

    // Moves the status only while it is one of `fromStatuses`; null when it wasn't
    setStatusIfIn(paymentId, fromStatuses, status, session) {
        return one(
            'UPDATE payments SET status = $3 WHERE id = $1 AND status = ANY($2::text[]) RETURNING *',
            [String(paymentId), fromStatuses, status],
            session
        );
    }

    async addAttempt(paymentId, attempt, session) {
        await query(
            `INSERT INTO payment_attempts
                (payment_id, razorpay_payment_id, status, method, error_code, error_description, error_reason, error_source, error_step, at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, COALESCE($10, date_trunc('milliseconds', now())))`,
            [
                String(paymentId),
                attempt.paymentId || null,
                attempt.status || null,
                attempt.method || null,
                attempt.errorCode || null,
                attempt.errorDescription || null,
                attempt.errorReason || null,
                attempt.errorSource || null,
                attempt.errorStep || null,
                attempt.at || null
            ],
            session
        );
    }

    // Records the captured Razorpay payment, only if this Payment has none yet; null otherwise
    async markCaptured(paymentId, { razorpayPaymentId, method, capturedAt }, attempt, session) {
        const { rowCount } = await query(
            `UPDATE payments SET razorpay_payment_id = $2, status = 'captured', method = $3, captured_at = $4
             WHERE id = $1 AND razorpay_payment_id IS NULL`,
            [String(paymentId), razorpayPaymentId, method || null, capturedAt],
            session
        );
        if (rowCount === 0) return null;
        await this.addAttempt(paymentId, attempt, session);
        return this.findById(paymentId, session);
    }

    async setWalletTransaction(paymentId, walletTransactionId, session) {
        await query('UPDATE payments SET wallet_transaction_id = $2 WHERE id = $1', [String(paymentId), String(walletTransactionId)], session);
    }

    // Adds a refund only if no refund with the same key exists yet (idempotent): the payment, or null if it already
    // had it. countAmount false: a refund of another Razorpay payment (a duplicate), not counted in refunded_paise
    async pushRefundIfAbsent(paymentId, refund, session, { countAmount = true } = {}) {
        const { rowCount } = await query(
            `INSERT INTO payment_refunds
                (payment_id, key, razorpay_payment_id, refund_id, amount, status, destination, reason, at, processed_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, date_trunc('milliseconds', now())), $10)
             ON CONFLICT (payment_id, key) DO NOTHING`,
            [
                String(paymentId),
                refund.key,
                refund.razorpayPaymentId || null,
                refund.refundId || null,
                refund.amount,
                refund.status,
                refund.destination,
                refund.reason || null,
                refund.at || null,
                refund.processedAt || null
            ],
            session
        );
        if (rowCount === 0) return null;
        if (countAmount) {
            await query('UPDATE payments SET refunded_paise = refunded_paise + $2 WHERE id = $1', [String(paymentId), refund.amount], session);
        } else {
            // Still bump updated_at so concurrent readers notice the change
            await query('UPDATE payments SET updated_at = now() WHERE id = $1', [String(paymentId)], session);
        }
        return this.findById(paymentId, session);
    }

    // Claims a queued refund for sending (queued → processing, tries + 1); false when someone else has it
    async claimQueuedRefund(paymentId, key) {
        const { rowCount } = await query(
            `UPDATE payment_refunds SET status = 'processing', tries = tries + 1
             WHERE payment_id = $1 AND key = $2 AND status = 'queued'`,
            [String(paymentId), key]
        );
        return rowCount > 0;
    }

    // Sending a refund failed: back to the queue, or failed for good
    async releaseRefund(paymentId, key, { status, lastError }) {
        await query(
            'UPDATE payment_refunds SET status = $3, last_error = $4 WHERE payment_id = $1 AND key = $2',
            [String(paymentId), key, status, lastError || null]
        );
    }

    // Razorpay's refund state → our refund entry
    async updateRefundState(paymentId, key, { refundId, status, processedAt }, session) {
        await query(
            `UPDATE payment_refunds SET refund_id = $3, status = $4, processed_at = COALESCE($5, processed_at)
             WHERE payment_id = $1 AND key = $2`,
            [String(paymentId), key, refundId, status, processedAt || null],
            session
        );
    }

    // Payments with a refund in one of `statuses` (refund job)
    async findWithRefundStatus(statuses, limit = 20) {
        const { rows } = await query(
            `SELECT * FROM payments p
             WHERE EXISTS (SELECT 1 FROM payment_refunds r WHERE r.payment_id = p.id AND r.status = ANY($1::text[]))
             ORDER BY p.updated_at ASC LIMIT $2`,
            [statuses, limit]
        );
        return withDetails(rows);
    }

    // Wallet top-ups still waiting for payment after their deadline (expiry job)
    async findStaleTopups(now, limit = 20) {
        const { rows } = await query(
            `SELECT * FROM payments
             WHERE purpose = 'wallet_topup' AND status IN ('created', 'attempted') AND expires_at < $1
             ORDER BY expires_at ASC LIMIT $2`,
            [now, limit]
        );
        return withDetails(rows);
    }
}

module.exports = new PaymentRepository();
