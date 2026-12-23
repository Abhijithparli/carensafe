const bonusRepository = require('../../repositories/network/bonus.repository');
const productRepository = require('../../repositories/user/product.repository');
const walletService = require('../user/wallet/wallet.service');
const { withTransaction } = require('../../utils/transaction');
const { computeLevelBonus } = require('../../utils/levelBonus');
const { query } = require('../../db');

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const EARNER_EXPORT_LIMIT = 5000;
const ENTRY_EXPORT_LIMIT = 20000;

const rupees = (paise) => `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

/**
 * Runs `work` inside a SAVEPOINT of the caller's transaction: if it fails, only its own writes are undone and the
 * error is logged, so a bonus problem never blocks the order it belongs to.
 */
const inSavepoint = async (session, label, work) => {
    await query('SAVEPOINT level_bonus', [], session);
    try {
        const result = await work();
        await query('RELEASE SAVEPOINT level_bonus', [], session);
        return result;
    } catch (error) {
        await query('ROLLBACK TO SAVEPOINT level_bonus', [], session);
        // Serialization failures / deadlocks must still abort the whole transaction (withTransaction retries it)
        if (['40001', '40P01'].includes(error.code)) throw error;
        console.error(`[Level bonus] ${label} failed:`, error.message);
        return null;
    }
};

/**
 * Level bonus with dynamic compression (see utils/levelBonus.js for the rule). Amounts are set per product × role
 * (₹ per unit). When an order is confirmed, every active line pays the buyer (their own role's amount) and the buyer's
 * upline: bonuses go straight into the
 * earners' wallets (status 'credited'); what compression couldn't place is recorded as 'unallocated' (company keeps
 * it). An admin settles a member's whole unpaid amount in one payout, which takes it back out of the wallet.
 * Bonuses aren't reversed when an order is later cancelled or returned.
 */
class BonusService {
    // ── Rules ─────────────────────────────────────────────────────────────────────────────────────────────

    getRulesMatrix() {
        return bonusRepository.findRulesMatrix();
    }

    // amounts: [{ roleId, amount (rupees, ≥ 0, 2 decimals) }]; 0 / missing removes that role's amount
    async setProductRules(productId, amounts) {
        const product = await productRepository.findById(productId);
        if (!product) throw httpError('Product not found.', 404);
        const roles = await bonusRepository.findRoles();
        const roleIds = new Set(roles.map((role) => role._id));
        const unknown = amounts.filter((entry) => !roleIds.has(String(entry.roleId)));
        if (unknown.length > 0) throw httpError('One or more roles were not found.', 404);

        const rows = amounts
            .map((entry) => ({ roleId: String(entry.roleId), amountPaise: Math.round(Number(entry.amount) * 100) }))
            .filter((entry) => entry.amountPaise > 0);
        await withTransaction((session) => bonusRepository.replaceProductRules(productId, rows, session));
        return (await bonusRepository.findRulesMatrix()).products.find((row) => row._id === String(productId));
    }

    // ── Awarding ──────────────────────────────────────────────────────────────────────────────────────────

    /**
     * Pays the level bonus of a confirmed order, inside the order's own transaction (`session`). Idempotent: an order
     * confirmed twice (e.g. revived after a late payment) pays each earner once per line. Only buyers who are in the
     * network have an upline; anyone else's orders pay no bonus.
     */
    awardForOrder(order, session) {
        return inSavepoint(session, `order ${order.orderNumber}`, async () => {
            const lines = (order.items || []).filter((item) => item.status === 'active');
            if (lines.length === 0) return null;

            const rules = await bonusRepository.findRulesForProducts([...new Set(lines.map((item) => item.product))], session);
            if (rules.size === 0) return null;
            const buyer = await bonusRepository.findBuyerContext(order.user, session);
            if (!buyer) return null;
            const roles = await bonusRepository.findRoles(session);

            let paid = 0;
            let unallocated = 0;
            for (const item of lines) {
                const perUnitPaise = rules.get(String(item.product));
                if (!perUnitPaise) continue;
                const { awards, unallocated: leftover } = computeLevelBonus({
                    roles,
                    perUnitPaise,
                    buyerRank: buyer.rank,
                    buyer: buyer.self,
                    upline: buyer.upline,
                    quantity: item.quantity
                });

                for (const award of awards) {
                    const key = `bonus:${item._id}:${award.earnerId}`;
                    const bonusId = await bonusRepository.insertBonus(
                        {
                            orderId: order._id,
                            orderItemId: item._id,
                            productId: item.product,
                            productName: item.name,
                            quantity: item.quantity,
                            buyerId: order.user,
                            earnerId: award.earnerId,
                            roleId: award.roleId,
                            roleName: award.roleName,
                            ownPaise: award.ownPaise,
                            compressedPaise: award.compressedPaise,
                            amountPaise: award.amountPaise,
                            breakdown: award.breakdown,
                            status: 'credited',
                            idempotencyKey: key
                        },
                        session
                    );
                    if (!bonusId) continue; // already paid for this line
                    const { transaction } = await walletService.credit(
                        {
                            userId: award.earnerId,
                            amountPaise: award.amountPaise,
                            source: 'level_bonus',
                            orderId: order._id,
                            itemId: item._id,
                            description: `Level bonus · ${item.name} ×${item.quantity} · ${order.orderNumber}`,
                            idempotencyKey: key
                        },
                        session
                    );
                    await bonusRepository.setWalletTransaction(bonusId, transaction._id, session);
                    paid += award.amountPaise;
                }

                if (leftover.amountPaise > 0) {
                    const inserted = await bonusRepository.insertBonus(
                        {
                            orderId: order._id,
                            orderItemId: item._id,
                            productId: item.product,
                            productName: item.name,
                            quantity: item.quantity,
                            buyerId: order.user,
                            earnerId: null,
                            ownPaise: 0,
                            compressedPaise: leftover.amountPaise,
                            amountPaise: leftover.amountPaise,
                            breakdown: leftover.breakdown,
                            status: 'unallocated',
                            idempotencyKey: `bonus:${item._id}:unallocated`
                        },
                        session
                    );
                    if (inserted) unallocated += leftover.amountPaise;
                }
            }
            return { paidPaise: paid, unallocatedPaise: unallocated };
        });
    }

    // ── Payouts ───────────────────────────────────────────────────────────────────────────────────────────

    /**
     * "Mark as paid": settles EVERY unpaid bonus of the member in one payout (the full amount, never part of it),
     * and takes that amount out of their wallet, in one transaction.
     */
    async payOut(userId, { note } = {}, adminId) {
        return withTransaction(async (session) => {
            const unpaid = await bonusRepository.lockUnpaid(userId, session);
            if (unpaid.length === 0) throw httpError('This member has no unpaid bonus.', 409);
            const amountPaise = unpaid.reduce((sum, bonus) => sum + bonus.amountPaise, 0);

            const payout = await bonusRepository.createPayout(
                { userId, amountPaise, bonusCount: unpaid.length, note: note?.trim(), createdBy: adminId },
                session
            );
            let transaction;
            try {
                ({ transaction } = await walletService.debit(
                    {
                        userId,
                        amountPaise,
                        source: 'bonus_payout',
                        description: `Level bonus paid out (${unpaid.length} bonus${unpaid.length === 1 ? '' : 'es'})${note?.trim() ? ` · ${note.trim()}` : ''}`,
                        idempotencyKey: `bonus-payout:${payout.id}`
                    },
                    session
                ));
            } catch (error) {
                if (error.statusCode === 400) {
                    throw httpError(`The member's wallet holds less than the ${rupees(amountPaise)} owed, so it can't be settled here.`, 409);
                }
                throw error;
            }
            await bonusRepository.finishPayout(payout.id, transaction._id, unpaid.map((bonus) => bonus._id), session);
            return { payoutId: payout.id, amountPaise, bonusCount: unpaid.length };
        });
    }

    // ── Reports ───────────────────────────────────────────────────────────────────────────────────────────

    summary() {
        return bonusRepository.summary();
    }

    async listEarners(filters, page, limit) {
        await this.#assertDownlineAnchor(filters.downlineOf);
        return bonusRepository.findEarnersPaginated(filters, page, limit);
    }

    listEntries(filters, page, limit) {
        return bonusRepository.findEntriesPaginated(filters, page, limit);
    }

    // CSV export of the earners list: { earners, total, totals, truncated, limit }
    async exportEarners(filters) {
        await this.#assertDownlineAnchor(filters.downlineOf);
        const { rows, total, totals } = await bonusRepository.exportEarners(filters, EARNER_EXPORT_LIMIT);
        return { earners: rows, total, totals, truncated: total > rows.length, limit: EARNER_EXPORT_LIMIT };
    }

    // CSV export of every bonus line behind the earners list: { entries, total, truncated, limit }
    async exportEntries(filters) {
        await this.#assertDownlineAnchor(filters.downlineOf);
        const { rows, total } = await bonusRepository.exportEntries(filters, ENTRY_EXPORT_LIMIT);
        return { entries: rows, total, truncated: total > rows.length, limit: ENTRY_EXPORT_LIMIT };
    }

    // A downline filter on someone outside the network would silently match nobody: say so instead
    async #assertDownlineAnchor(userId) {
        if (!userId) return;
        const { rows } = await query('SELECT 1 FROM network_members WHERE user_id = $1', [String(userId)]);
        if (!rows[0]) throw httpError('That member is not in the network.', 404);
    }

    totalsForUser(userId) {
        return bonusRepository.totalsForUser(userId);
    }

    // The member's own view: totals, recent bonuses and payouts
    async getMyEarnings(userId, { page = 1, limit = 20 } = {}) {
        const [totals, entries, payouts] = await Promise.all([
            bonusRepository.totalsForUser(userId),
            bonusRepository.findEntriesPaginated({ earnerId: userId }, page, limit),
            bonusRepository.findPayoutsForUser(userId)
        ]);
        // Members see the buyer's first name only
        const data = entries.data.map(({ buyer, ...entry }) => ({ ...entry, buyer: buyer ? { firstName: buyer.firstName } : null }));
        return { totals, entries: { ...entries, data }, payouts };
    }
}

module.exports = new BonusService();
