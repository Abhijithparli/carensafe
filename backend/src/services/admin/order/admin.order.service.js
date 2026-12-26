const orderRepository = require('../../../repositories/user/order.repository');
const productRepository = require('../../../repositories/user/product.repository');
const paymentRepository = require('../../../repositories/user/payment.repository');
const orderService = require('../../user/order/order.service');
const paymentService = require('../../user/payment/payment.service');
const { ORDER_STATUSES, ADMIN_CANCELLABLE_STATUSES, STATUS_TRANSITIONS, PENDING_PAYMENT_STATUS, NOT_ORDERABLE_STATUSES } = require('../../../config/orders');
const { readable, recalculatePricing, statusAfterReturns, isPrepaid, paymentStatusAfterRefund } = require('../../../utils/order');
const { withTransaction } = require('../../../utils/transaction');

const RETURN_ITEM_STATUSES = ['return_requested', 'return_approved'];

const httpError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const sameId = (a, b) => String(a) === String(b);

const notFound = () => httpError('Order not found.', 404);
const changedMeanwhile = () => httpError('This order was just updated. Refresh and try again.', 409);

const findItem = (order, itemId) => {
    const item = order.items.find((line) => sameId(line._id, itemId));
    if (!item) throw httpError('Item not found in this order.', 404);
    return item;
};

// Start of today, server time
const startOfToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
};

// What the admin panel may offer for this order
// Razorpay audit trail for the admin panel (no secrets are stored, so it can be shown as is)
const toAdminPayment = (payment) => ({
    _id: payment._id,
    purpose: payment.purpose,
    amount: payment.amount,
    currency: payment.currency,
    status: payment.status,
    method: payment.method,
    mode: payment.mode,
    razorpayOrderId: payment.razorpayOrderId,
    razorpayPaymentId: payment.razorpayPaymentId,
    attempts: payment.attempts,
    refunds: payment.refunds,
    refundedPaise: payment.refundedPaise,
    capturedAt: payment.capturedAt,
    expiresAt: payment.expiresAt,
    createdAt: payment.createdAt
});

const toAdminOrder = (order, payments = []) => ({
    ...order,
    allowedNextStatuses: STATUS_TRANSITIONS[order.orderStatus] || [],
    canCancel: ADMIN_CANCELLABLE_STATUSES.includes(order.orderStatus) || order.orderStatus === PENDING_PAYMENT_STATUS,
    payments: payments.map(toAdminPayment)
});

class AdminOrderService {
    // search: order number, name / phone on the order, or the customer's name / email / phone
    async listOrders({ page, limit, search, orderStatus, paymentStatus, from, to, hasReturnRequest, ordered }) {
        const filters = { orderStatus, paymentStatus, hasReturnRequest: Boolean(hasReturnRequest), search };
        // 'true' = ticked as ordered, 'false' = still to order, '' = both
        if (ordered) filters.isOrdered = ordered === 'true';
        if (from) filters.createdFrom = new Date(from);
        if (to) {
            // Whole "to" day included
            const end = new Date(to);
            end.setHours(23, 59, 59, 999);
            filters.createdTo = end;
        }
        // Search text is matched literally (ILIKE), never as a pattern
        return orderRepository.findPaginated(filters, page, limit, { withCustomer: true });
    }

    async getStats() {
        const [byStatus, today, pendingReturns] = await Promise.all([
            orderRepository.countByStatus(),
            orderRepository.countSince(startOfToday()),
            orderRepository.countItemsWithStatus(['return_requested'])
        ]);
        const counts = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0]));
        byStatus.forEach(({ _id, count }) => {
            counts[_id] = count;
        });
        return {
            total: Object.values(counts).reduce((total, count) => total + count, 0),
            byStatus: counts,
            today,
            pendingReturns
        };
    }

    async getOrder(orderId) {
        const [order, payments] = await Promise.all([orderRepository.findByIdWithCustomer(orderId), paymentRepository.findByOrder(orderId)]);
        if (!order) throw notFound();
        return toAdminOrder(order, payments);
    }

    // Only the steps in STATUS_TRANSITIONS. Shipping can save courier + tracking (all optional); delivery records
    // deliveredAt and, for COD, marks the payment as paid.
    async updateStatus(orderId, { status, note, courier, trackingNumber, trackingUrl, expectedDelivery }) {
        const order = await orderRepository.findById(orderId);
        if (!order) throw notFound();

        if (status === 'cancelled') {
            throw httpError('Use "Cancel order" to cancel an order (a reason is required).', 400);
        }
        const allowed = STATUS_TRANSITIONS[order.orderStatus] || [];
        if (!allowed.includes(status)) {
            throw httpError(`Cannot change status from ${readable(order.orderStatus)} to ${readable(status)}.`, 400);
        }

        const now = new Date();
        const changes = { orderStatus: status };
        if (status === 'shipped') {
            changes.tracking = {
                ...(courier?.trim() && { courier: courier.trim() }),
                ...(trackingNumber?.trim() && { trackingNumber: trackingNumber.trim() }),
                ...(trackingUrl && { trackingUrl: trackingUrl.trim() }),
                ...(expectedDelivery && { expectedDelivery: new Date(expectedDelivery) })
            };
        } else if (expectedDelivery) {
            changes.tracking = { ...(order.tracking || {}), expectedDelivery: new Date(expectedDelivery) };
        }
        if (status === 'delivered') {
            changes.deliveredAt = now;
            if (order.paymentMethod === 'cod') changes.paymentStatus = 'paid';
        }

        const { courier: by, trackingNumber: number } = changes.tracking || {};
        const defaultNote =
            status === 'shipped' && (by || number) ? `Shipped${by ? ` with ${by}` : ''}${number ? ` (${by ? '' : 'tracking number '}${number})` : ''}` : undefined;
        const saved = await orderRepository.updateIfUnchanged(order._id, order.updatedAt, {
            ...changes,
            history: [{ status, note: note?.trim() || defaultNote, by: 'admin', at: now }]
        });
        if (!saved) throw changedMeanwhile();
        return this.getOrder(orderId);
    }

    // The admin's own tick "ordered": independent of the order status, never shown to the customer
    async setOrdered(orderId, ordered) {
        const order = await orderRepository.findById(orderId);
        if (!order) throw notFound();
        if (ordered && NOT_ORDERABLE_STATUSES.includes(order.orderStatus)) {
            throw httpError(`A ${readable(order.orderStatus)} order can't be marked as ordered.`, 400);
        }
        await orderRepository.setOrdered(orderId, ordered);
        return this.getOrder(orderId);
    }

    // Same rules and stock handling as a customer cancellation; admins may also cancel shipped orders
    async cancelOrder(orderId, { reason, note }) {
        const order = await orderRepository.findById(orderId);
        if (!order) throw notFound();
        // Unpaid online order: Razorpay is checked first, then stock and the wallet part go back
        if (order.orderStatus === PENDING_PAYMENT_STATUS) {
            await paymentService.cancelUnpaidOrder(order, { by: 'admin', reason, note });
            return this.getOrder(orderId);
        }
        await orderService.cancelItems({
            loadOrder: (session) => orderRepository.findById(orderId, session),
            itemId: null,
            reason,
            note,
            by: 'admin',
            allowedStatuses: ADMIN_CANCELLABLE_STATUSES
        });
        paymentService.kickRefunds();
        return this.getOrder(orderId);
    }

    // Approve or reject one requested return. A rejection needs a reason (shown to the customer).
    async decideReturn(orderId, itemId, { decision, adminReason }) {
        const order = await orderRepository.findById(orderId);
        if (!order) throw notFound();
        const item = findItem(order, itemId);
        if (item.status !== 'return_requested') throw httpError('This item has no pending return request.', 409);

        const reason = (adminReason || '').trim();
        if (decision === 'rejected' && reason.length < 5) {
            throw httpError('A reason of at least 5 characters is required to reject a return.', 400);
        }

        const now = new Date();
        const items = order.items.map((line) =>
            sameId(line._id, itemId)
                ? {
                    ...line,
                    status: decision === 'approved' ? 'return_approved' : 'return_rejected',
                    return: { ...line.return, decision, decidedAt: now, ...(reason && { adminReason: reason }) }
                }
                : line
        );
        const label = decision === 'approved' ? 'Return approved' : 'Return rejected';

        const saved = await orderRepository.updateIfUnchanged(order._id, order.updatedAt, {
            items,
            orderStatus: statusAfterReturns(items),
            history: [
                {
                    status: decision === 'approved' ? 'return_approved' : 'return_rejected',
                    note: `${label} for ${item.name}${reason ? `: ${reason}` : ''}`,
                    by: 'admin',
                    at: now
                }
            ]
        });
        if (!saved) throw changedMeanwhile();
        return this.getOrder(orderId);
    }

    // The unopened pack came back: restock the variant and add the line to the refundable amount. A prepaid order's line
    // is refunded in the same transaction (orderService.refundForOrderItems); COD refunds stay manual.
    async markReturnReceived(orderId, itemId) {
        await withTransaction(async (session) => {
            const order = await orderRepository.findById(orderId, session);
            if (!order) throw notFound();
            const item = findItem(order, itemId);
            if (item.status !== 'return_approved') throw httpError('Only approved returns can be marked as received.', 409);

            const now = new Date();
            let items = order.items.map((line) =>
                sameId(line._id, itemId) ? { ...line, status: 'returned', return: { ...line.return, receivedAt: now } } : line
            );
            const orderStatus = statusAfterReturns(items);
            const prepaid = isPrepaid(order);
            let pricing = recalculatePricing(order.pricing, items, { prepaid });
            let paymentStatus = order.paymentStatus;
            const extra = {};
            const history = [{ status: 'returned', note: `Return received for ${item.name} (restocked)`, by: 'admin', at: now }];

            await productRepository.incrementVariantStock(item.product, item.variant, item.quantity, session);

            if (prepaid) {
                const refund = await orderService.refundForOrderItems(order, [item], session);
                const credited = refund.byItem[String(item._id)];
                if (credited) items = items.map((line) => (sameId(line._id, itemId) ? { ...line, refund: credited } : line));
                pricing = { ...pricing, refundedAmount: (order.pricing.refundedAmount || 0) + refund.totalPaise / 100 };
                paymentStatus = paymentStatusAfterRefund(items);
                extra.payment = { refundedWalletPaise: refund.refundedWalletPaise, refundedOnlinePaise: refund.refundedOnlinePaise };
                if (refund.historyEntry) history.push(refund.historyEntry);
            }

            const saved = await orderRepository.updateIfUnchanged(
                order._id,
                order.updatedAt,
                { items, orderStatus, pricing, paymentStatus, ...extra, history },
                session
            );
            if (!saved) throw changedMeanwhile();
        });
        paymentService.kickRefunds();
        return this.getOrder(orderId);
    }

    // Every item with an open return (requested or approved, waiting for the pack), across orders
    listReturnItems({ page, limit }) {
        return orderRepository.findItemsWithStatusPaginated(RETURN_ITEM_STATUSES, page, limit);
    }
}

module.exports = new AdminOrderService();
