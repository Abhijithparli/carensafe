/**
 * Adds 12 made-up orders for trying out the admin orders page, or removes them again.
 *
 *   npm run test-orders                 # adds them (removes the previous ones first)
 *   npm run test-orders -- --remove     # removes them
 *
 *   In Docker:  docker compose exec backend node scripts/test-orders.js [--remove]
 *
 * They belong to made-up customers (test-order-…@example.com) and are numbered CNS-TEST-…, which is also how they are
 * found again: nothing else is ever deleted. No emails are sent, no money moves and stock isn't reserved. Until they are
 * removed they count in the dashboard and the reports. Refuses to run with NODE_ENV=production unless
 * --allow-production is also passed.
 */
const crypto = require('crypto');
const env = require('../src/config/envValidation');
const db = require('../src/db');
const passwordUtil = require('../src/utils/password');
const userRepository = require('../src/repositories/user/user.repository');
const orderRepository = require('../src/repositories/user/order.repository');

const REMOVE = process.argv.includes('--remove');
const ALLOW_PRODUCTION = process.argv.includes('--allow-production');
const EMAILS = 'test-order-%@example.com';
const HOUR = 60 * 60 * 1000;

const CUSTOMERS = [
    { firstName: 'Meera', lastName: 'Test', phone: '9000000001', line1: '12 Sample Street', city: 'Kochi', state: 'Kerala', pincode: '682001' },
    { firstName: 'Divya', lastName: 'Test', phone: '9000000002', line1: '48 Example Road', city: 'Alappuzha', state: 'Kerala', pincode: '688001' },
    { firstName: 'Lakshmi', lastName: 'Test', phone: '9000000003', line1: '7 Demo Lane', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001' },
    { firstName: 'Sana', lastName: 'Test', phone: '9000000004', line1: '101 Trial Residency', city: 'Bengaluru', state: 'Karnataka', pincode: '560001' }
];

// customer: index above; items: [index of the product, quantity]; hours: placed this long ago; ordered: already ticked
const ORDERS = [
    { customer: 0, items: [[0, 1]], hours: 1, status: 'pending', method: 'cod' },
    { customer: 1, items: [[1, 2]], hours: 3, status: 'pending', method: 'wallet' },
    { customer: 2, items: [[2, 1], [0, 2]], hours: 6, status: 'pending', method: 'cod' },
    { customer: 3, items: [[3, 1]], hours: 20, status: 'confirmed', method: 'cod' },
    { customer: 0, items: [[4, 1]], hours: 28, status: 'confirmed', method: 'wallet' },
    { customer: 1, items: [[0, 3]], hours: 33, status: 'confirmed', method: 'cod', ordered: true },
    { customer: 2, items: [[1, 1]], hours: 52, status: 'shipped', method: 'cod', ordered: true },
    { customer: 3, items: [[2, 2]], hours: 75, status: 'out_for_delivery', method: 'wallet', ordered: true },
    { customer: 0, items: [[3, 1]], hours: 120, status: 'delivered', method: 'cod', ordered: true },
    { customer: 1, items: [[0, 1], [1, 1]], hours: 150, status: 'delivered', method: 'wallet', ordered: true },
    { customer: 2, items: [[2, 1]], hours: 130, status: 'return_requested', method: 'cod', ordered: true },
    { customer: 3, items: [[0, 1]], hours: 60, status: 'cancelled', method: 'cod' }
];

const STEPS = ['pending', 'confirmed', 'shipped', 'out_for_delivery', 'delivered'];
const DELIVERED = ['delivered', 'return_requested'];

const remove = (session) =>
    (async () => {
        const mine = 'SELECT id FROM users WHERE email LIKE $1 AND NOT is_admin';
        // Ticks, cancellations and refunds made while testing leave wallet entries behind
        await db.query(`DELETE FROM payments WHERE user_id IN (${mine})`, [EMAILS], session);
        await db.query(`DELETE FROM wallet_transactions WHERE user_id IN (${mine})`, [EMAILS], session);
        const { rowCount } = await db.query(`DELETE FROM orders WHERE order_number LIKE 'CNS-TEST-%' AND user_id IN (${mine})`, [EMAILS], session);
        await db.query(`DELETE FROM wallets WHERE user_id IN (${mine})`, [EMAILS], session);
        await db.query('DELETE FROM users WHERE email LIKE $1 AND NOT is_admin', [EMAILS], session);
        return rowCount;
    })();

const historyOf = (status, placedAt) => {
    const entry = (name, step, by) => ({ status: name, by, at: new Date(placedAt + step * 6 * HOUR) });
    if (status === 'cancelled') return [entry('pending', 0, 'user'), entry('cancelled', 0.25, 'user')];
    const reached = STEPS.slice(0, STEPS.indexOf(DELIVERED.includes(status) ? 'delivered' : status) + 1);
    const history = reached.map((name, step) => entry(name, step, step === 0 ? 'user' : 'admin'));
    if (status === 'return_requested') history.push(entry('return_requested', 5, 'user'));
    return history;
};

const add = async () => {
    // One pack of every pad and combo in the shop
    const { rows: products } = await db.query(
        `SELECT DISTINCT ON (v.product_id) v.product_id, v.id, v.name, v.size, v.price, v.mrp, v.pieces, v.contents, v.images -> 0 ->> 'url' AS image
         FROM product_variants v JOIN products p ON p.id = v.product_id
         WHERE v.is_active AND p.is_active AND v.pieces IS NOT NULL ORDER BY v.product_id, v.position`
    );
    if (products.length === 0) throw new Error('There are no products to order yet.');
    // Random and never shown: nobody can log in as these customers
    const password = await passwordUtil.hash(crypto.randomBytes(24).toString('hex'));

    return db.withTransaction(async (session) => {
        await remove(session);
        const userIds = [];
        for (const [index, { firstName, lastName, phone }] of CUSTOMERS.entries()) {
            const user = await userRepository.create({ firstName, lastName, phone, password, email: `test-order-${index + 1}@example.com`, isAdmin: false }, session);
            userIds.push(user._id);
        }
        for (const [index, { customer, items, hours, status, method, ordered }] of ORDERS.entries()) {
            const { firstName, lastName, ...address } = CUSTOMERS[customer];
            const placedAt = Date.now() - hours * HOUR;
            const lines = items.map(([product, quantity]) => {
                const { product_id, id, name, size, price, mrp, pieces, contents, image } = products[product % products.length];
                return {
                    product: product_id, variant: id, name, size, image, pieces, contents, quantity,
                    price: Number(price), mrp: Number(mrp ?? price), lineTotal: Number(price) * quantity,
                    status: status === 'cancelled' ? 'cancelled' : status === 'return_requested' ? 'return_requested' : 'active'
                };
            });
            const subtotal = lines.reduce((sum, { lineTotal }) => sum + lineTotal, 0);
            const shipping = subtotal >= 550 ? 0 : 50;
            const total = status === 'cancelled' ? 0 : subtotal + shipping;
            const history = historyOf(status, placedAt);
            const at = (name) => history.find((entry) => entry.status === name)?.at || null;
            const order = await orderRepository.create(
                {
                    user: userIds[customer],
                    orderNumber: `CNS-TEST-${String(index + 1).padStart(4, '0')}`,
                    shippingAddress: { fullName: `${firstName} ${lastName}`, ...address, country: 'India', type: 'Home' },
                    pricing: { subtotal, shipping, total },
                    paymentMethod: method,
                    payment: { walletPaise: method === 'wallet' ? Math.round(total * 100) : 0 },
                    paymentStatus: method === 'wallet' || DELIVERED.includes(status) ? 'paid' : 'pending',
                    orderStatus: status,
                    items: lines,
                    statusHistory: history
                },
                session
            );
            const isSent = Boolean(at('shipped'));
            await db.query(
                `UPDATE orders SET created_at = $2, delivered_at = $3, cancelled_at = $4, ordered_at = $5, tracking = $6 WHERE id = $1`,
                [
                    order._id, new Date(placedAt), at('delivered'), at('cancelled'), ordered ? new Date(placedAt + 2 * HOUR) : null,
                    isSent ? JSON.stringify({ courier: 'Test Courier', trackingNumber: `TEST${1000 + index}` }) : null
                ],
                session
            );
            if (status === 'cancelled') {
                await db.query('UPDATE order_items SET cancellation = $2 WHERE order_id = $1', [order._id, JSON.stringify({ reason: 'ordered_by_mistake', cancelledBy: 'user', at: at('cancelled') })], session);
            }
            if (status === 'return_requested') {
                await db.query('UPDATE order_items SET return_info = $2 WHERE order_id = $1', [order._id, JSON.stringify({ reason: 'size_mismatch', packUnopenedConfirmed: true, requestedAt: at('return_requested') })], session);
            }
        }
        return ORDERS.length;
    });
};

const run = async () => {
    if (env.IS_PRODUCTION && !ALLOW_PRODUCTION) {
        throw new Error('NODE_ENV is production. These are made-up orders; pass --allow-production as well if you really mean it.');
    }
    if (REMOVE) console.log(`Removed ${await db.withTransaction(remove)} test orders and their customers.`);
    else console.log(`Added ${await add()} test orders (CNS-TEST-0001 …).`);
};

run()
    .catch((error) => {
        console.error(error.message);
        process.exitCode = 1;
    })
    .finally(() => process.exit());
