const bonusRepository = require('../../repositories/network/bonus.repository');
const networkRepository = require('../../repositories/network/network.repository');
const orderRepository = require('../../repositories/user/order.repository');
const productRepository = require('../../repositories/user/product.repository');
const userRepository = require('../../repositories/user/user.repository');
const walletService = require('../user/wallet/wallet.service');
const { withTransaction } = require('../../utils/transaction');
const { computeLevelBonus } = require('../../utils/levelBonus');
const { NOT_ORDERABLE_STATUSES } = require('../../config/orders');
const { query } = require('../../db');

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const EARNER_EXPORT_LIMIT = 5000;
const ENTRY_EXPORT_LIMIT = 20000;

// Lines a late calculation pays for: still bought (cancelled, returned and open returns are left out)
const BONUS_ITEM_STATUSES = ['active', 'return_rejected'];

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
 * Ledger rows are never edited: corrections are new rows (adjust), and amounts set after an order was confirmed are
 * paid by calculateForOrder.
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

            let paidPaise = 0;
            let unallocatedPaise = 0;
            for (const item of lines) {
                const perUnitPaise = rules.get(String(item.product));
                if (!perUnitPaise) continue;
                const recorded = await this.#recordLine(order, item, this.#computeLine(item, perUnitPaise, buyer, roles), session);
                paidPaise += recorded.paidPaise;
                unallocatedPaise += recorded.unallocatedPaise;
            }
            return { paidPaise, unallocatedPaise };
        });
    }

    // buyer: bonusRepository.findBuyerContext
    #computeLine(item, perUnitPaise, buyer, roles) {
        return computeLevelBonus({
            roles,
            perUnitPaise,
            buyerRank: buyer.rank,
            buyer: buyer.self,
            upline: buyer.upline,
            quantity: item.quantity
        });
    }

    // Writes one line's computed bonus: a ledger row + wallet credit per earner, and the unallocated rest
    async #recordLine(order, item, { awards, unallocated: leftover }, session) {
        let paidPaise = 0;
        let unallocatedPaise = 0;
        const line = {
            orderId: order._id,
            orderItemId: item._id,
            productId: item.product,
            productName: item.name,
            quantity: item.quantity,
            buyerId: order.user
        };
        for (const award of awards) {
            const key = `bonus:${item._id}:${award.earnerId}`;
            const bonusId = await bonusRepository.insertBonus(
                {
                    ...line,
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
            paidPaise += award.amountPaise;
        }

        if (leftover.amountPaise > 0) {
            const inserted = await bonusRepository.insertBonus(
                {
                    ...line,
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
            if (inserted) unallocatedPaise = leftover.amountPaise;
        }
        return { paidPaise, unallocatedPaise };
    }

    // ── One order (admin) ─────────────────────────────────────────────────────────────────────────────────

    /**
     * Where each line of an order stands, using TODAY's amounts, roles and tree. state:
     *   calculated    it has bonus rows already: never calculated again, even if the amounts or the tree changed since (the
     *                 per-earner keys alone wouldn't stop a changed upline from being paid a second time)
     *   ready         nothing recorded yet and a bonus is due (computed: what it would pay)
     *   no_amounts    no level bonus amounts are set for the product
     *   nothing_due   amounts are set, but only for roles that don't take part for this buyer
     *   not_eligible  the order isn't paid / placed, the line was cancelled or returned, or the buyer isn't in the network
     */
    async #assessLines(order, entries, session) {
        const buyer = await bonusRepository.findBuyerContext(order.user, session);
        const rules = await bonusRepository.findRulesForProducts([...new Set(order.items.map((item) => item.product))], session);
        const roles = await bonusRepository.findRoles(session);
        const calculated = new Set(entries.filter((entry) => entry.kind === 'order').map((entry) => String(entry.orderItemId)));
        const orderEligible = Boolean(buyer) && !NOT_ORDERABLE_STATUSES.includes(order.orderStatus);

        return order.items.map((item) => {
            if (calculated.has(String(item._id))) return { item, state: 'calculated' };
            if (!orderEligible || !BONUS_ITEM_STATUSES.includes(item.status)) return { item, state: 'not_eligible' };
            const perUnitPaise = rules.get(String(item.product));
            if (!perUnitPaise) return { item, state: 'no_amounts' };
            const computed = this.#computeLine(item, perUnitPaise, buyer, roles);
            if (computed.awards.length === 0 && computed.unallocated.amountPaise === 0) return { item, state: 'nothing_due' };
            return { item, state: 'ready', computed };
        });
    }

    /**
     * The buyer's place in the network and the bonus of one order, for Admin › Order:
     * { inNetwork, buyer, upline (direct sponsor first), lines: [{ itemId, name, quantity, state, preview? }], entries, canCalculate }
     */
    async getOrderBonus(orderId) {
        const order = await orderRepository.findById(orderId);
        if (!order) throw httpError('Order not found.', 404);
        const [buyer, ancestors, entries] = await Promise.all([
            networkRepository.findMember(order.user),
            networkRepository.findAncestors(order.user),
            bonusRepository.findEntriesForOrder(orderId)
        ]);
        const lines = await this.#assessLines(order, entries);
        return {
            inNetwork: Boolean(buyer),
            buyer,
            upline: [...ancestors].reverse(),
            lines: lines.map(({ item, state, computed }) => ({
                itemId: item._id,
                name: item.name,
                quantity: item.quantity,
                state,
                ...(computed && {
                    preview: {
                        awards: computed.awards.map(({ earnerId, roleName, amountPaise, breakdown }) => ({ earnerId, roleName, amountPaise, breakdown })),
                        unallocatedPaise: computed.unallocated.amountPaise,
                        unallocatedBreakdown: computed.unallocated.breakdown
                    }
                })
            })),
            entries,
            canCalculate: lines.some((line) => line.state === 'ready')
        };
    }

    /**
     * Pays the level bonus of an order's lines that never got one (the product had no amounts when it was confirmed), with
     * today's amounts and tree. Lines already calculated are skipped, so repeating it changes nothing. The order and
     * the tree are locked first, and READ COMMITTED lets a second click see what the first one wrote.
     */
    async calculateForOrder(orderId) {
        const result = await withTransaction(
            async (session) => {
                await networkRepository.lockTree(session);
                if (!(await bonusRepository.lockOrder(orderId, session))) throw httpError('Order not found.', 404);
                const order = await orderRepository.findById(orderId, session);
                const entries = await bonusRepository.findEntriesForOrder(orderId, session);
                const ready = (await this.#assessLines(order, entries, session)).filter((line) => line.state === 'ready');

                const totals = { orderNumber: order.orderNumber, calculatedLines: ready.length, paidPaise: 0, unallocatedPaise: 0 };
                for (const { item, computed } of ready) {
                    const recorded = await this.#recordLine(order, item, computed, session);
                    totals.paidPaise += recorded.paidPaise;
                    totals.unallocatedPaise += recorded.unallocatedPaise;
                }
                return totals;
            },
            { isolation: 'READ COMMITTED' }
        );
        return { ...result, bonus: await this.getOrderBonus(orderId) };
    }

    // ── Adjustments ───────────────────────────────────────────────────────────────────────────────────────

    /**
     * Adds to (direction 'add') or takes from ('deduct') what a member is owed, as a NEW ledger row and wallet
     * transaction; nothing existing is edited. A deduction can't exceed what they're owed now (money already paid out
     * can't be taken back here). requestId: one per form, so a double click or retry records it once.
     */
    async adjust({ userId, direction, amount, note, orderId, requestId }, adminId) {
        const paise = Math.round(Number(amount) * 100);
        const isDeduction = direction === 'deduct';
        const key = `bonus-adjust:${requestId}`;
        if (!(await userRepository.findById(userId))) throw httpError('Member not found.', 404);

        return withTransaction(async (session) => {
            const totals = await bonusRepository.totalsForUser(userId, session);
            // Someone who left the network can still be owed (or owe) something
            if (totals.count === 0 && !(await networkRepository.findPosition(userId, session))) {
                throw httpError('Only network members can have bonus adjustments.', 409);
            }
            if (orderId && !(await orderRepository.findById(orderId, session))) throw httpError('Order not found.', 404);

            const adjustmentId = await bonusRepository.insertAdjustment(
                { userId, amountPaise: isDeduction ? -paise : paise, note, orderId, createdBy: adminId, idempotencyKey: key },
                session
            );
            if (!adjustmentId) return { owedPaise: totals.unpaidPaise, alreadyApplied: true };
            if (isDeduction && paise > totals.unpaidPaise) {
                throw httpError(`This member is owed ${rupees(totals.unpaidPaise)}, so at most that can be deducted.`, 409);
            }

            let transaction;
            try {
                ({ transaction } = await walletService[isDeduction ? 'debit' : 'credit'](
                    {
                        userId,
                        amountPaise: paise,
                        source: 'adjustment',
                        orderId,
                        description: `Bonus adjustment · ${note}`,
                        idempotencyKey: key
                    },
                    session
                ));
            } catch (error) {
                if (isDeduction && error.statusCode === 400) {
                    throw httpError(`The member's wallet holds less than ${rupees(paise)}, so it can't be deducted.`, 409);
                }
                throw error;
            }
            await bonusRepository.setWalletTransaction(adjustmentId, transaction._id, session);
            const amountPaise = isDeduction ? -paise : paise;
            return { adjustmentId, amountPaise, owedPaise: totals.unpaidPaise + amountPaise, alreadyApplied: false };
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
            // Bonuses cancelled out by deductions
            if (amountPaise <= 0) throw httpError('This member has nothing left to pay out.', 409);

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
        // Members see the buyer's first name only, and not which admin made an adjustment
        const data = entries.data.map(({ buyer, createdBy, earner, ...entry }) => ({ ...entry, buyer: buyer ? { firstName: buyer.firstName } : null }));
        return { totals, entries: { ...entries, data }, payouts };
    }
}

module.exports = new BonusService();
