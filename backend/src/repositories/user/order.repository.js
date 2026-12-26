const { query, withTransaction } = require('../../db');
const { NOT_ORDERABLE_STATUSES } = require('../../config/orders');
const { compact, compactOrUndefined, containsPattern, paginated, offsetOf } = require('../../db/helpers');

// ── Row → order object (the same shape the API has always returned) ─────────────────────────────────────────

const toItem = (row) =>
    compact({
        _id: row.id,
        product: row.product_id,
        variant: row.variant_id,
        name: row.name,
        image: row.image,
        size: row.size,
        pieces: row.pieces,
        contents: row.contents,
        price: row.price,
        mrp: row.mrp,
        quantity: row.quantity,
        lineTotal: row.line_total,
        status: row.status,
        cancellation: compactOrUndefined(row.cancellation),
        return: compactOrUndefined(row.return_info),
        refund: compactOrUndefined(row.refund)
    });

const toHistory = (row) => compact({ status: row.status, note: row.note, by: row.by, at: row.at });

const toCustomer = (row) =>
    row.customer_id
        ? compact({
            _id: row.customer_id,
            firstName: row.customer_first_name,
            lastName: row.customer_last_name,
            email: row.customer_email,
            phone: row.customer_phone
        })
        : null;

const toPricing = (row) => ({
    subtotal: row.subtotal,
    discount: row.discount,
    shipping: row.shipping,
    total: row.total,
    refundableAmount: row.refundable_amount,
    refundedAmount: row.refunded_amount
});

// withHistory false: lists (no status history, no Razorpay ids), like the old list projection
const toOrder = (row, { items = [], history = [], withHistory = true, withCustomer = false } = {}) => {
    const order = {
        _id: row.id,
        user: withCustomer ? toCustomer(row) : row.user_id,
        orderNumber: row.order_number,
        items,
        shippingAddress: row.shipping_address,
        pricing: toPricing(row),
        paymentMethod: row.payment_method,
        payment: {
            walletPaise: row.wallet_paise,
            onlinePaise: row.online_paise,
            refundedWalletPaise: row.refunded_wallet_paise,
            refundedOnlinePaise: row.refunded_online_paise
        },
        paymentRef: row.payment_ref,
        idempotencyKey: row.idempotency_key,
        expiresAt: row.expires_at,
        paymentStatus: row.payment_status,
        orderStatus: row.order_status,
        tracking: compactOrUndefined(row.tracking),
        deliveredAt: row.delivered_at,
        cancelledAt: row.cancelled_at,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
    // Admin only: when an admin ticked the order as ordered
    if (withCustomer) order.orderedAt = row.ordered_at;
    if (withHistory) {
        order.statusHistory = history;
        order.razorpay = compactOrUndefined({ orderId: row.razorpay_order_id, paymentId: row.razorpay_payment_id });
    }
    // `user` stays even when null (a deleted customer), like the old populate
    const { user, ...rest } = order;
    return { ...compact(rest), user };
};

const CUSTOMER_JOIN = `
    LEFT JOIN users u ON u.id = o.user_id`;
const CUSTOMER_COLUMNS = `,
    u.id AS customer_id, u.first_name AS customer_first_name, u.last_name AS customer_last_name,
    u.email AS customer_email, u.phone AS customer_phone`;

// Orders with their items (and history), keeping the order of `rows`
const hydrate = async (rows, session, { withHistory = true, withCustomer = false } = {}) => {
    if (rows.length === 0) return [];
    const ids = rows.map((row) => row.id);
    const [items, history] = await Promise.all([
        query('SELECT * FROM order_items WHERE order_id = ANY($1::text[]) ORDER BY order_id, position', [ids], session),
        withHistory
            ? query('SELECT * FROM order_status_history WHERE order_id = ANY($1::text[]) ORDER BY order_id, id', [ids], session)
            : { rows: [] }
    ]);
    const group = (list, map) => {
        const byOrder = new Map();
        list.forEach((row) => {
            if (!byOrder.has(row.order_id)) byOrder.set(row.order_id, []);
            byOrder.get(row.order_id).push(map(row));
        });
        return byOrder;
    };
    const itemsBy = group(items.rows, toItem);
    const historyBy = group(history.rows, toHistory);
    return rows.map((row) =>
        toOrder(row, { items: itemsBy.get(row.id) || [], history: historyBy.get(row.id) || [], withHistory, withCustomer })
    );
};

const findOne = async (sql, params, session, options) => {
    const { rows } = await query(sql, params, session);
    const [order] = await hydrate(rows, session, options);
    return order || null;
};

const insertHistory = (orderId, entries, session) =>
    query(
        `INSERT INTO order_status_history (order_id, status, note, by, at)
         SELECT $1, x.status, x.note, x.by, COALESCE(x.at, date_trunc('milliseconds', now()))
         FROM jsonb_to_recordset($2::jsonb) AS x(status text, note text, by text, at timestamptz)`,
        [orderId, JSON.stringify(entries)],
        session
    );

const json = (value) => (value === undefined || value === null ? null : JSON.stringify(value));

// ── Filters ──────────────────────────────────────────────────────────────────────────────────────────────

const RETURN_ITEM_STATUSES = ['return_requested', 'return_approved'];

/**
 * filters: { userId, orderStatuses: [], orderStatus, paymentStatus, hasReturnRequest, isOrdered, createdFrom, createdTo, search }
 * search: order number, name / phone on the order, or the customer's name / email / phone (literal text)
 */
const buildOrderWhere = (filters, params) => {
    const add = (value) => {
        params.push(value);
        return `$${params.length}`;
    };
    const where = ['TRUE'];
    if (filters.userId) where.push(`o.user_id = ${add(String(filters.userId))}`);
    if (filters.orderStatuses) where.push(`o.order_status = ANY(${add(filters.orderStatuses)}::text[])`);
    if (filters.orderStatus) where.push(`o.order_status = ${add(filters.orderStatus)}`);
    if (filters.paymentStatus) where.push(`o.payment_status = ${add(filters.paymentStatus)}`);
    if (filters.hasReturnRequest) {
        where.push(`EXISTS (SELECT 1 FROM order_items ri WHERE ri.order_id = o.id AND ri.status = ANY(${add(RETURN_ITEM_STATUSES)}::text[]))`);
    }
    // Still to order: not ticked, and an order that will be sent at all
    if (filters.isOrdered === true) where.push('o.ordered_at IS NOT NULL');
    if (filters.isOrdered === false) where.push(`o.ordered_at IS NULL AND NOT (o.order_status = ANY(${add(NOT_ORDERABLE_STATUSES)}::text[]))`);
    if (filters.createdFrom) where.push(`o.created_at >= ${add(filters.createdFrom)}`);
    if (filters.createdTo) where.push(`o.created_at <= ${add(filters.createdTo)}`);

    const text = (filters.search || '').trim();
    if (text) {
        const pattern = add(containsPattern(text));
        const words = text.split(/\s+/);
        // "Priya Sharma": first word in the first name, last word in the last name
        const fullName =
            words.length > 1
                ? ` OR (cu.first_name ILIKE ${add(containsPattern(words[0]))} AND cu.last_name ILIKE ${add(containsPattern(words[words.length - 1]))})`
                : '';
        where.push(`(
            o.order_number ILIKE ${pattern}
            OR o.shipping_address ->> 'fullName' ILIKE ${pattern}
            OR o.shipping_address ->> 'phone' ILIKE ${pattern}
            OR EXISTS (
                SELECT 1 FROM users cu WHERE cu.id = o.user_id AND (
                    cu.first_name ILIKE ${pattern} OR cu.last_name ILIKE ${pattern}
                    OR cu.email ILIKE ${pattern} OR cu.phone ILIKE ${pattern}${fullName}
                )
            )
        )`);
    }
    return where.join(' AND ');
};

// Report filters: { statuses } (sales) or { excludeStatuses, start, end } (orders placed in a window)
const buildPlacedWhere = ({ excludeStatuses, start, end }, params) => {
    const where = ['TRUE'];
    if (excludeStatuses) {
        params.push(excludeStatuses);
        where.push(`NOT (o.order_status = ANY($${params.length}::text[]))`);
    }
    if (start) {
        params.push(start);
        where.push(`o.created_at >= $${params.length}`);
    }
    if (end) {
        params.push(end);
        where.push(`o.created_at < $${params.length}`);
    }
    return where.join(' AND ');
};

/**
 * Sales of the admin reports: orders in `statuses`, dated by delivery (orders delivered before delivered_at existed:
 * placed date), in [start, end). Adds sale_date, returned_amount, units (kept), units_returned and item_count.
 * Uses $1 = statuses, $2 = start, $3 = end.
 */
const SALES_CTE = `
    WITH sales AS (
        SELECT o.*,
            COALESCE(o.delivered_at, o.created_at) AS sale_date,
            COALESCE(li.returned_amount, 0) AS returned_amount,
            COALESCE(li.units, 0) AS units,
            COALESCE(li.units_returned, 0) AS units_returned,
            COALESCE(li.item_count, 0) AS item_count
        FROM orders o
        LEFT JOIN LATERAL (
            SELECT
                sum(i.line_total) FILTER (WHERE i.status = 'returned') AS returned_amount,
                sum(i.quantity) FILTER (WHERE i.status NOT IN ('cancelled', 'returned')) AS units,
                sum(i.quantity) FILTER (WHERE i.status = 'returned') AS units_returned,
                count(*) AS item_count
            FROM order_items i WHERE i.order_id = o.id
        ) li ON TRUE
        WHERE o.order_status = ANY($1::text[])
          AND COALESCE(o.delivered_at, o.created_at) >= $2
          AND COALESCE(o.delivered_at, o.created_at) < $3
    )`;

// Chart bucket key: to_char of the timestamp in the report timezone
const bucket = (column, formatParam, timezoneParam) => `to_char(${column} AT TIME ZONE ${timezoneParam}, ${formatParam})`;

// Shared by the user order service and the admin order service
class OrderRepository {
    /**
     * Creates the order, its items (in order) and its first history entries. A second order with the same
     * idempotency key fails with a unique violation on orders_user_idempotency_key_idx, a taken order number on
     * orders_order_number_key.
     */
    async create(orderData, session) {
        const run = async (client) => {
            const pricing = orderData.pricing || {};
            const payment = orderData.payment || {};
            const { rows } = await query(
                `INSERT INTO orders (
                    user_id, order_number, idempotency_key, shipping_address,
                    subtotal, discount, shipping, total, refundable_amount, refunded_amount,
                    payment_method, payment_status, order_status, wallet_paise, online_paise, expires_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
                RETURNING id`,
                [
                    String(orderData.user),
                    orderData.orderNumber,
                    orderData.idempotencyKey || null,
                    JSON.stringify(orderData.shippingAddress),
                    pricing.subtotal,
                    pricing.discount || 0,
                    pricing.shipping || 0,
                    pricing.total,
                    pricing.refundableAmount || 0,
                    pricing.refundedAmount || 0,
                    orderData.paymentMethod,
                    orderData.paymentStatus || 'pending',
                    orderData.orderStatus || 'pending',
                    payment.walletPaise || 0,
                    payment.onlinePaise || 0,
                    orderData.expiresAt || null
                ],
                client
            );
            const orderId = rows[0].id;

            if (!orderData.items || orderData.items.length === 0) {
                const error = new Error('An order needs at least one item.');
                error.statusCode = 400;
                throw error;
            }
            await query(
                `INSERT INTO order_items (
                    order_id, position, product_id, variant_id, name, image, size, pieces, contents, price, mrp, quantity,
                    line_total, status
                )
                SELECT $1, x.position, x.product, x.variant, x.name, x.image, x.size, x.pieces, x.contents, x.price, x.mrp, x.quantity,
                       x."lineTotal", COALESCE(x.status, 'active')
                FROM jsonb_to_recordset($2::jsonb) AS x(
                    position int, product text, variant text, name text, image text, size text, pieces int, contents text,
                    price numeric, mrp numeric, quantity int, "lineTotal" numeric, status text
                )`,
                [orderId, JSON.stringify(orderData.items.map((item, position) => ({ ...item, position })))],
                client
            );
            if (orderData.statusHistory?.length) await insertHistory(orderId, orderData.statusHistory, client);
            return this.findById(orderId, client);
        };
        return session ? run(session) : withTransaction(run);
    }

    async existsByNumber(orderNumber) {
        const { rows } = await query('SELECT 1 FROM orders WHERE order_number = $1', [orderNumber]);
        return rows.length > 0;
    }

    // The order a checkout attempt already created (same user + client idempotency key)
    findByIdempotencyKey(userId, idempotencyKey, session) {
        return findOne('SELECT * FROM orders WHERE user_id = $1 AND idempotency_key = $2', [String(userId), idempotencyKey], session);
    }

    // Unpaid online orders past their payment deadline (expiry job), oldest first
    async findExpiredPending(now, limit = 20) {
        const { rows } = await query(
            `SELECT * FROM orders WHERE order_status = 'pending_payment' AND expires_at < $1 ORDER BY expires_at ASC LIMIT $2`,
            [now, limit]
        );
        return hydrate(rows);
    }

    // Scoped to the user: another user's order id simply isn't found
    findOwn(userId, orderId, session) {
        return findOne('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [String(orderId), String(userId)], session);
    }

    findById(orderId, session) {
        return findOne('SELECT * FROM orders WHERE id = $1', [String(orderId)], session);
    }

    findByIdWithCustomer(orderId) {
        return findOne(
            `SELECT o.* ${CUSTOMER_COLUMNS} FROM orders o ${CUSTOMER_JOIN} WHERE o.id = $1`,
            [String(orderId)],
            null,
            { withCustomer: true }
        );
    }

    // A source refund of one line moved on (pending → completed / failed)
    async updateItemRefundStatus(orderId, itemId, { status, refundId }, session) {
        const patch = { onlineStatus: status, ...(refundId && { razorpayRefundId: refundId }) };
        const { rowCount } = await query(
            `UPDATE order_items SET refund = COALESCE(refund, '{}'::jsonb) || $3::jsonb WHERE order_id = $1 AND id = $2`,
            [String(orderId), String(itemId), JSON.stringify(patch)],
            session
        );
        // The order changed: readers holding its old updated_at must notice
        if (rowCount > 0) await query('UPDATE orders SET updated_at = now() WHERE id = $1', [String(orderId)], session);
    }

    // Ticking twice keeps the first time
    async setOrdered(orderId, ordered) {
        await query('UPDATE orders SET ordered_at = CASE WHEN $2 THEN COALESCE(ordered_at, now()) END WHERE id = $1', [String(orderId), ordered]);
    }

    /**
     * Saves changes to an order only if nobody changed it since it was read (updated_at still matches); null
     * otherwise. `changes` (all optional; null clears a date):
     *   orderStatus, paymentStatus, pricing (whole object), payment ({ walletPaise, onlinePaise, refundedWalletPaise,
     *   refundedOnlinePaise }, partial), razorpay ({ orderId, paymentId }, partial), paymentRef, tracking (whole object),
     *   deliveredAt, cancelledAt, expiresAt,
     *   items (every line, with _id: status / cancellation / return / refund are saved),
     *   history (entries appended to the status history)
     */
    updateIfUnchanged(orderId, updatedAt, changes, session) {
        const run = async (client) => {
            const params = [String(orderId), updatedAt];
            const set = [];
            const assign = (column, value) => {
                params.push(value);
                set.push(`${column} = $${params.length}`);
            };
            const has = (key) => Object.prototype.hasOwnProperty.call(changes, key);

            if (has('orderStatus')) assign('order_status', changes.orderStatus);
            if (has('paymentStatus')) assign('payment_status', changes.paymentStatus);
            if (has('paymentRef')) assign('payment_ref', changes.paymentRef ? String(changes.paymentRef) : null);
            if (has('tracking')) assign('tracking', json(changes.tracking));
            if (has('deliveredAt')) assign('delivered_at', changes.deliveredAt);
            if (has('cancelledAt')) assign('cancelled_at', changes.cancelledAt);
            if (has('expiresAt')) assign('expires_at', changes.expiresAt);
            if (changes.pricing) {
                const pricing = changes.pricing;
                assign('subtotal', pricing.subtotal);
                assign('discount', pricing.discount || 0);
                assign('shipping', pricing.shipping || 0);
                assign('total', pricing.total);
                assign('refundable_amount', pricing.refundableAmount || 0);
                assign('refunded_amount', pricing.refundedAmount || 0);
            }
            const payment = changes.payment || {};
            if (payment.walletPaise !== undefined) assign('wallet_paise', payment.walletPaise);
            if (payment.onlinePaise !== undefined) assign('online_paise', payment.onlinePaise);
            if (payment.refundedWalletPaise !== undefined) assign('refunded_wallet_paise', payment.refundedWalletPaise);
            if (payment.refundedOnlinePaise !== undefined) assign('refunded_online_paise', payment.refundedOnlinePaise);
            const razorpay = changes.razorpay || {};
            if (razorpay.orderId !== undefined) assign('razorpay_order_id', razorpay.orderId);
            if (razorpay.paymentId !== undefined) assign('razorpay_payment_id', razorpay.paymentId);

            // An UPDATE with no column changes still moves updated_at (trigger), so the check below always claims it
            if (set.length === 0) set.push('updated_at = updated_at');
            const { rowCount } = await query(`UPDATE orders SET ${set.join(', ')} WHERE id = $1 AND updated_at = $2`, params, client);
            if (rowCount === 0) return null;

            if (changes.items) {
                await query(
                    `UPDATE order_items AS oi
                     SET status = x.status, cancellation = x.cancellation, return_info = x."return", refund = x.refund
                     FROM jsonb_to_recordset($2::jsonb) AS x(_id text, status text, cancellation jsonb, "return" jsonb, refund jsonb)
                     WHERE oi.order_id = $1 AND oi.id = x._id`,
                    [
                        String(orderId),
                        JSON.stringify(
                            changes.items.map((item) => ({
                                _id: String(item._id),
                                status: item.status,
                                cancellation: compactOrUndefined(item.cancellation) || null,
                                return: compactOrUndefined(item.return) || null,
                                refund: compactOrUndefined(item.refund) || null
                            }))
                        )
                    ],
                    client
                );
            }
            if (changes.history?.length) await insertHistory(String(orderId), changes.history, client);
            return this.findById(orderId, client);
        };
        return session ? run(session) : withTransaction(run);
    }

    // filters: see buildOrderWhere. Newest first, without status history; withCustomer: `user` is the customer
    async findPaginated(filters = {}, page = 1, limit = 10, { withCustomer = false } = {}) {
        const params = [];
        const where = buildOrderWhere(filters, params);
        const columns = withCustomer ? `o.* ${CUSTOMER_COLUMNS}` : 'o.*';
        const join = withCustomer ? CUSTOMER_JOIN : '';
        const [list, count] = await Promise.all([
            query(
                `SELECT ${columns} FROM orders o ${join} WHERE ${where}
                 ORDER BY o.created_at DESC, o.id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
                [...params, limit, offsetOf(page, limit)]
            ),
            query(`SELECT count(*) AS total FROM orders o WHERE ${where}`, params)
        ]);
        const data = await hydrate(list.rows, null, { withHistory: false, withCustomer });
        return paginated(data, count.rows[0].total, page, limit);
    }

    // [{ _id: status, count }]
    /**
     * Whether a customer has placed an order: anything but unpaid online attempts (waiting for payment, failed,
     * expired, or cancelled before payment). COD / wallet orders count even when cancelled later.
     */
    async hasPlacedOrder(userId, session) {
        const { rows } = await query(
            `SELECT 1 FROM orders
             WHERE user_id = $1
               AND order_status NOT IN ('pending_payment', 'payment_failed', 'payment_expired')
               -- Cancelled online orders that were never paid online (a returned wallet part makes them 'refunded', so not payment_status)
               AND NOT (order_status = 'cancelled' AND payment_method = 'razorpay' AND razorpay_payment_id IS NULL)
             LIMIT 1`,
            [String(userId)],
            session
        );
        return rows.length > 0;
    }

    async countByStatus() {
        const { rows } = await query('SELECT order_status, count(*) AS count FROM orders GROUP BY order_status');
        return rows.map((row) => ({ _id: row.order_status, count: row.count }));
    }

    async countSince(date) {
        const { rows } = await query('SELECT count(*) AS total FROM orders WHERE created_at >= $1', [date]);
        return rows[0].total;
    }

    async countItemsWithStatus(statuses) {
        const { rows } = await query('SELECT count(*) AS total FROM order_items WHERE status = ANY($1::text[])', [statuses]);
        return rows[0].total;
    }

    // One row per order item in `statuses` (newest request first), with the order and customer basics
    async findItemsWithStatusPaginated(statuses, page = 1, limit = 10) {
        const [list, count] = await Promise.all([
            query(
                `SELECT i.*, o.id AS order_id, o.order_number, o.order_status, o.payment_method, o.delivered_at,
                        o.shipping_address ->> 'fullName' AS shipping_name ${CUSTOMER_COLUMNS}
                 FROM order_items i JOIN orders o ON o.id = i.order_id ${CUSTOMER_JOIN}
                 WHERE i.status = ANY($1::text[])
                 ORDER BY (i.return_info ->> 'requestedAt')::timestamptz DESC NULLS LAST, o.id DESC, i.position ASC
                 LIMIT $2 OFFSET $3`,
                [statuses, limit, offsetOf(page, limit)]
            ),
            query('SELECT count(*) AS total FROM order_items WHERE status = ANY($1::text[])', [statuses])
        ]);
        const data = list.rows.map((row) =>
            compact({
                _id: row.order_id,
                orderId: row.order_id,
                orderNumber: row.order_number,
                orderStatus: row.order_status,
                paymentMethod: row.payment_method,
                deliveredAt: row.delivered_at,
                item: toItem(row),
                customer: toCustomer(row),
                shippingName: row.shipping_name
            })
        );
        return paginated(data, count.rows[0].total, page, limit);
    }

    // ── Admin reports ────────────────────────────────────────────────────────────────────────────────────

    // { orders, gross, discount, shipping, returnedAmount, units, unitsReturned } of the sales in [start, end)
    async salesSummary({ statuses }, { start, end }) {
        const { rows } = await query(
            `${SALES_CTE}
             SELECT count(*) AS orders,
                    COALESCE(sum(total), 0) AS gross,
                    COALESCE(sum(discount), 0) AS discount,
                    COALESCE(sum(shipping), 0) AS shipping,
                    COALESCE(sum(returned_amount), 0) AS returned_amount,
                    COALESCE(sum(units), 0) AS units,
                    COALESCE(sum(units_returned), 0) AS units_returned
             FROM sales`,
            [statuses, start, end]
        );
        const row = rows[0];
        return {
            orders: row.orders,
            gross: row.gross,
            discount: row.discount,
            shipping: row.shipping,
            returnedAmount: row.returned_amount,
            units: row.units,
            unitsReturned: row.units_returned
        };
    }

    // [{ _id: bucket key, orders, gross, returnedAmount }] for one to_char format
    async salesTimeline({ statuses }, { start, end }, format, timezone) {
        const { rows } = await query(
            `${SALES_CTE}
             SELECT ${bucket('sale_date', '$4', '$5')} AS key, count(*) AS orders,
                    sum(total) AS gross, sum(returned_amount) AS returned_amount
             FROM sales GROUP BY 1`,
            [statuses, start, end, format, timezone]
        );
        return rows.map((row) => ({ _id: row.key, orders: row.orders, gross: row.gross, returnedAmount: row.returned_amount }));
    }

    // Newest sale first, with the customer (the PDF export asks for one big page)
    async salesPaginated({ statuses }, { start, end }, page = 1, limit = 10) {
        const params = [statuses, start, end];
        const [list, count] = await Promise.all([
            query(
                `${SALES_CTE}
                 SELECT s.*, u.first_name AS customer_first_name, u.last_name AS customer_last_name, u.email AS customer_email,
                        u.id AS customer_id, NULL AS customer_phone
                 FROM sales s LEFT JOIN users u ON u.id = s.user_id
                 ORDER BY s.sale_date DESC, s.id DESC LIMIT $4 OFFSET $5`,
                [...params, limit, offsetOf(page, limit)]
            ),
            query(`${SALES_CTE} SELECT count(*) AS total FROM sales`, params)
        ]);
        const data = list.rows.map((row) =>
            compact({
                _id: row.id,
                orderNumber: row.order_number,
                orderStatus: row.order_status,
                paymentMethod: row.payment_method,
                saleDate: row.sale_date,
                createdAt: row.created_at,
                pricing: toPricing(row),
                returnedAmount: row.returned_amount,
                units: row.units,
                unitsReturned: row.units_returned,
                itemCount: row.item_count,
                customer: toCustomer(row),
                shippingName: row.shipping_address?.fullName
            })
        );
        return paginated(data, count.rows[0].total, page, limit);
    }

    // Best sellers by kept units: [{ _id: productId, name, image, units, revenue }]
    async topProducts({ statuses }, { start, end }, limit = 5) {
        const { rows } = await query(
            `${SALES_CTE}
             SELECT i.product_id,
                    (array_agg(i.name ORDER BY s.sale_date DESC))[1] AS name,
                    (array_agg(i.image ORDER BY s.sale_date DESC))[1] AS image,
                    sum(i.quantity) AS units,
                    sum(i.line_total) AS revenue
             FROM sales s JOIN order_items i ON i.order_id = s.id
             WHERE i.status NOT IN ('cancelled', 'returned')
             GROUP BY i.product_id
             ORDER BY units DESC, revenue DESC, i.product_id
             LIMIT $4`,
            [statuses, start, end, limit]
        );
        return rows.map((row) => ({ _id: row.product_id, name: row.name, image: row.image, units: row.units, revenue: row.revenue }));
    }

    // Orders placed (by created_at): [{ _id: bucket key, orders, amount }]. filters: { excludeStatuses, start, end }
    async placedTimeline(filters, format, timezone) {
        const params = [];
        const where = buildPlacedWhere(filters, params);
        params.push(format, timezone);
        const { rows } = await query(
            `SELECT ${bucket('o.created_at', `$${params.length - 1}`, `$${params.length}`)} AS key,
                    count(*) AS orders, sum(o.total) AS amount
             FROM orders o WHERE ${where} GROUP BY 1`,
            params
        );
        return rows.map((row) => ({ _id: row.key, orders: row.orders, amount: row.amount }));
    }

    // [{ _id: paymentMethod, orders, amount }]. filters: { excludeStatuses, start, end }
    async countByPaymentMethod(filters) {
        const params = [];
        const where = buildPlacedWhere(filters, params);
        const { rows } = await query(
            `SELECT o.payment_method, count(*) AS orders, sum(o.total) AS amount FROM orders o WHERE ${where} GROUP BY o.payment_method`,
            params
        );
        return rows.map((row) => ({ _id: row.payment_method, orders: row.orders, amount: row.amount }));
    }

    // Latest orders with the customer (dashboard). filters: { excludeStatuses }
    async findRecent(filters, limit = 5) {
        const params = [];
        const where = buildPlacedWhere(filters, params);
        params.push(limit);
        const { rows } = await query(
            `SELECT o.* ${CUSTOMER_COLUMNS} FROM orders o ${CUSTOMER_JOIN} WHERE ${where}
             ORDER BY o.created_at DESC, o.id DESC LIMIT $${params.length}`,
            params
        );
        return rows.map((row) => ({
            _id: row.id,
            orderNumber: row.order_number,
            orderStatus: row.order_status,
            paymentMethod: row.payment_method,
            pricing: toPricing(row),
            createdAt: row.created_at,
            user: toCustomer(row),
            shippingAddress: { fullName: row.shipping_address?.fullName }
        }));
    }
}

module.exports = new OrderRepository();
