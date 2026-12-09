/**
 * One-off data import: copies an existing CareNSafe MongoDB database into the PostgreSQL schema, keeping every id
 * (ObjectIds become the same 24-character hex strings), so links, JWTs and Razorpay refund notes keep working.
 *
 *   npm install --no-save mongodb@6
 *   MONGO_URI="mongodb+srv://..." npm run db:import-mongo -- --dry-run   # counts only, writes nothing
 *   MONGO_URI="mongodb+srv://..." npm run db:import-mongo                # imports
 *
 * - Runs the schema migrations first, then imports everything in ONE transaction (all or nothing).
 * - Refuses to run when the PostgreSQL tables already hold data (pass --force to import anyway; duplicates are skipped).
 * - A row that violates a constraint (e.g. an invalid legacy phone number) is skipped and reported, not fatal.
 * Back up both databases first.
 */
require('../src/config/envValidation');
const db = require('../src/db');
const { runMigrations } = require('../src/db/migrate');

const DRY_RUN = process.argv.includes('--dry-run');
const FORCE = process.argv.includes('--force');

const id = (value) => (value === null || value === undefined ? null : String(value));
const date = (value) => (value ? new Date(value) : null);
const json = (value) => (value === null || value === undefined ? null : JSON.stringify(value));
const num = (value, fallback = 0) => (typeof value === 'number' && Number.isFinite(value) ? value : fallback);

// Nested values (cancellation, refund, tracking...) with ObjectIds turned into strings
const plain = (value) => {
    if (value === null || value === undefined) return null;
    if (value instanceof Date) return value.toISOString();
    if (Array.isArray(value)) return value.map(plain);
    if (typeof value === 'object') {
        if (value._bsontype === 'ObjectId' || value._bsontype === 'ObjectID') return String(value);
        return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => [k, plain(v)]));
    }
    return value;
};

const stats = {};
const count = (table, outcome) => {
    stats[table] = stats[table] || { imported: 0, skipped: 0 };
    stats[table][outcome]++;
};

const run = async () => {
    const uri = (process.env.MONGO_URI || '').trim();
    if (!uri) throw new Error('Set MONGO_URI to the MongoDB database to import from.');
    let MongoClient;
    try {
        ({ MongoClient } = require('mongodb'));
    } catch {
        throw new Error('The MongoDB driver is not installed. Run: npm install --no-save mongodb@6');
    }

    const mongo = new MongoClient(uri);
    await mongo.connect();
    const source = mongo.db();
    const all = (name) => source.collection(name).find({}).toArray();
    console.log(`Source: MongoDB database "${source.databaseName}"${DRY_RUN ? ' (dry run: nothing is written)' : ''}`);

    const collections = [
        'users', 'products', 'addresses', 'carts', 'wishlists', 'orders',
        'wallets', 'wallettransactions', 'payments', 'contactmessages', 'processedwebhookevents'
    ];
    const data = {};
    for (const name of collections) {
        data[name] = await all(name);
        console.log(`  ${name}: ${data[name].length}`);
    }
    if (DRY_RUN) {
        await mongo.close();
        return;
    }

    await runMigrations();
    const { rows } = await db.query('SELECT (SELECT count(*) FROM users) + (SELECT count(*) FROM orders) AS rows');
    if (rows[0].rows > 0 && !FORCE) {
        throw new Error('PostgreSQL already has users / orders. Import into an empty database, or pass --force.');
    }

    await db.withTransaction(async (client) => {
        // Orders ↔ payments ↔ wallet transactions reference each other: check those foreign keys at commit
        await client.query('SET CONSTRAINTS ALL DEFERRED');
        let savepoint = 0;
        const insert = async (table, sql, params, label) => {
            const name = `sp_${++savepoint}`;
            await client.query(`SAVEPOINT ${name}`);
            try {
                const result = await client.query(sql, params);
                await client.query(`RELEASE SAVEPOINT ${name}`);
                count(table, result.rowCount > 0 ? 'imported' : 'skipped');
                return result.rowCount > 0;
            } catch (error) {
                await client.query(`ROLLBACK TO SAVEPOINT ${name}`);
                count(table, 'skipped');
                console.warn(`  skipped ${table} ${label}: ${error.message}`);
                return false;
            }
        };

        for (const u of data.users) {
            const authProvider = u.password ? u.authProvider || 'local' : 'google';
            await insert(
                'users',
                `INSERT INTO users (id, first_name, last_name, email, password, google_id, auth_provider, phone, is_blocked,
                    avatar_url, avatar_public_id, is_admin, tokens_valid_after, created_at, updated_at)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,COALESCE($14, now()),COALESCE($15, now()))
                 ON CONFLICT DO NOTHING`,
                [id(u._id), u.firstName || 'Customer', u.lastName || null, String(u.email || '').trim().toLowerCase(),
                    u.password || null, u.googleId || null, authProvider, u.phone || null, Boolean(u.isBlocked),
                    u.avatarUrl || null, u.avatarPublicId || null, Boolean(u.isAdmin), date(u.tokensValidAfter),
                    date(u.createdAt), date(u.updatedAt)],
                id(u._id)
            );
        }

        for (const p of data.products) {
            const ok = await insert(
                'products',
                `INSERT INTO products (id, name, description, is_active, created_at, updated_at)
                 VALUES ($1,$2,$3,$4,COALESCE($5, now()),COALESCE($6, now())) ON CONFLICT DO NOTHING`,
                [id(p._id), p.name, p.description || '', p.isActive !== false, date(p.createdAt), date(p.updatedAt)],
                id(p._id)
            );
            if (!ok) continue;
            for (const [position, v] of (p.variants || []).entries()) {
                await insert(
                    'product_variants',
                    `INSERT INTO product_variants (product_id, id, position, name, size, price, stock, images, is_active)
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT DO NOTHING`,
                    [id(p._id), id(v._id), position, v.name || p.name, v.size || '', num(v.price), Math.max(0, num(v.stock)),
                        json((v.images || []).map((image) => ({ _id: id(image._id), url: image.url, publicId: image.publicId }))),
                        v.isActive !== false],
                    `${id(p._id)}/${id(v._id)}`
                );
            }
        }

        const hasDefault = new Set();
        for (const a of data.addresses) {
            const coordinates = a.location?.coordinates?.length === 2 ? a.location.coordinates : null;
            const isDefault = Boolean(a.isDefault) && !hasDefault.has(id(a.user));
            if (isDefault) hasDefault.add(id(a.user));
            await insert(
                'addresses',
                `INSERT INTO addresses (id, user_id, full_name, phone, line1, line2, landmark, city, district, state, pincode,
                    country, type, is_default, longitude, latitude, formatted_address, created_at, updated_at)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,COALESCE($18, now()),COALESCE($19, now()))
                 ON CONFLICT DO NOTHING`,
                [id(a._id), id(a.user), a.fullName, a.phone, a.line1, a.line2 || null, a.landmark || null, a.city,
                    a.district || null, a.state, a.pincode, a.country || 'India', a.type || 'Home', isDefault,
                    coordinates ? coordinates[0] : null, coordinates ? coordinates[1] : null, a.formattedAddress || null,
                    date(a.createdAt), date(a.updatedAt)],
                id(a._id)
            );
        }

        for (const cart of data.carts) {
            for (const item of cart.items || []) {
                await insert(
                    'cart_items',
                    `INSERT INTO cart_items (id, user_id, product_id, variant_id, quantity, added_at)
                     VALUES ($1,$2,$3,$4,$5,COALESCE($6, now())) ON CONFLICT DO NOTHING`,
                    [id(item._id), id(cart.user), id(item.product), id(item.variant), Math.max(1, num(item.quantity, 1)), date(item.addedAt)],
                    id(item._id)
                );
            }
        }

        for (const w of data.wishlists) {
            if (!w.variant) {
                count('wishlist_items', 'skipped');
                continue;
            }
            await insert(
                'wishlist_items',
                `INSERT INTO wishlist_items (id, user_id, product_id, variant_id, created_at, updated_at)
                 VALUES ($1,$2,$3,$4,COALESCE($5, now()),COALESCE($6, now())) ON CONFLICT DO NOTHING`,
                [id(w._id), id(w.user), id(w.product), id(w.variant), date(w.createdAt), date(w.updatedAt)],
                id(w._id)
            );
        }

        for (const o of data.orders) {
            const pricing = o.pricing || {};
            const payment = o.payment || {};
            const ok = await insert(
                'orders',
                `INSERT INTO orders (id, user_id, order_number, shipping_address, subtotal, discount, shipping, total,
                    refundable_amount, refunded_amount, payment_method, wallet_paise, online_paise, refunded_wallet_paise,
                    refunded_online_paise, payment_ref, idempotency_key, expires_at, payment_status, order_status, tracking,
                    delivered_at, cancelled_at, razorpay_order_id, razorpay_payment_id, created_at, updated_at)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,
                    COALESCE($26, now()),COALESCE($27, now()))
                 ON CONFLICT DO NOTHING`,
                [id(o._id), id(o.user), o.orderNumber, json(plain(o.shippingAddress || {})), num(pricing.subtotal),
                    num(pricing.discount), num(pricing.shipping), num(pricing.total), num(pricing.refundableAmount),
                    num(pricing.refundedAmount), o.paymentMethod, num(payment.walletPaise), num(payment.onlinePaise),
                    num(payment.refundedWalletPaise), num(payment.refundedOnlinePaise), id(o.paymentRef),
                    o.idempotencyKey || null, date(o.expiresAt), o.paymentStatus || 'pending', o.orderStatus || 'pending',
                    json(plain(o.tracking)), date(o.deliveredAt), date(o.cancelledAt), o.razorpay?.orderId || null,
                    o.razorpay?.paymentId || null, date(o.createdAt), date(o.updatedAt)],
                o.orderNumber
            );
            if (!ok) continue;
            for (const [position, item] of (o.items || []).entries()) {
                await insert(
                    'order_items',
                    `INSERT INTO order_items (id, order_id, position, product_id, variant_id, name, image, size, pieces, price,
                        mrp, quantity, line_total, status, cancellation, return_info, refund)
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) ON CONFLICT DO NOTHING`,
                    [id(item._id), id(o._id), position, id(item.product), id(item.variant), item.name, item.image || null,
                        item.size || null, item.pieces ?? null, num(item.price), num(item.mrp, num(item.price)),
                        num(item.quantity, 1), num(item.lineTotal), item.status || 'active', json(plain(item.cancellation)),
                        json(plain(item.return)), json(plain(item.refund))],
                    `${o.orderNumber}/${id(item._id)}`
                );
            }
            for (const entry of o.statusHistory || []) {
                await insert(
                    'order_status_history',
                    `INSERT INTO order_status_history (order_id, status, note, by, at) VALUES ($1,$2,$3,$4,COALESCE($5, now()))`,
                    [id(o._id), entry.status, entry.note || null, entry.by || 'system', date(entry.at)],
                    o.orderNumber
                );
            }
        }

        for (const w of data.wallets) {
            await insert(
                'wallets',
                `INSERT INTO wallets (id, user_id, balance, created_at, updated_at)
                 VALUES ($1,$2,$3,COALESCE($4, now()),COALESCE($5, now())) ON CONFLICT DO NOTHING`,
                [id(w._id), id(w.user), Math.max(0, num(w.balance)), date(w.createdAt), date(w.updatedAt)],
                id(w._id)
            );
        }

        for (const t of data.wallettransactions) {
            await insert(
                'wallet_transactions',
                `INSERT INTO wallet_transactions (id, user_id, type, amount, source, order_id, order_item_id, description,
                    balance_after, status, idempotency_key, created_at, updated_at)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,COALESCE($12, now()),COALESCE($13, now())) ON CONFLICT DO NOTHING`,
                [id(t._id), id(t.user), t.type, num(t.amount), t.source, id(t.order), id(t.orderItem), t.description || null,
                    num(t.balanceAfter), t.status || 'completed', t.idempotencyKey, date(t.createdAt), date(t.updatedAt)],
                t.idempotencyKey
            );
        }

        for (const p of data.payments) {
            const ok = await insert(
                'payments',
                `INSERT INTO payments (id, user_id, purpose, order_id, wallet_transaction_id, amount, currency, razorpay_order_id,
                    razorpay_payment_id, status, method, refunded_paise, captured_at, mode, expires_at, created_at, updated_at)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,COALESCE($16, now()),COALESCE($17, now()))
                 ON CONFLICT DO NOTHING`,
                [id(p._id), id(p.user), p.purpose, id(p.order), id(p.walletTransaction), num(p.amount), p.currency || 'INR',
                    p.razorpayOrderId, p.razorpayPaymentId || null, p.status || 'created', p.method || null,
                    num(p.refundedPaise), date(p.capturedAt), p.mode || 'test', date(p.expiresAt), date(p.createdAt), date(p.updatedAt)],
                p.razorpayOrderId
            );
            if (!ok) continue;
            for (const a of p.attempts || []) {
                await insert(
                    'payment_attempts',
                    `INSERT INTO payment_attempts (payment_id, razorpay_payment_id, status, method, error_code, error_description,
                        error_reason, error_source, error_step, at)
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,COALESCE($10, now()))`,
                    [id(p._id), a.paymentId || null, a.status || null, a.method || null, a.errorCode || null,
                        a.errorDescription || null, a.errorReason || null, a.errorSource || null, a.errorStep || null, date(a.at)],
                    p.razorpayOrderId
                );
            }
            for (const r of p.refunds || []) {
                await insert(
                    'payment_refunds',
                    `INSERT INTO payment_refunds (payment_id, key, razorpay_payment_id, refund_id, amount, status, destination,
                        reason, tries, last_error, at, processed_at)
                     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,COALESCE($11, now()),$12) ON CONFLICT DO NOTHING`,
                    [id(p._id), r.key, r.razorpayPaymentId || null, r.refundId || null, num(r.amount), r.status, r.destination,
                        r.reason || null, num(r.tries), r.lastError || null, date(r.at), date(r.processedAt)],
                    r.key
                );
            }
        }

        for (const m of data.contactmessages) {
            await insert(
                'contact_messages',
                `INSERT INTO contact_messages (id, name, email, phone, topic, order_number, message, user_id, email_sent, status,
                    created_at, updated_at)
                 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,COALESCE($11, now()),COALESCE($12, now())) ON CONFLICT DO NOTHING`,
                [id(m._id), m.name, m.email, m.phone || null, m.topic, m.orderNumber || null, m.message, id(m.user),
                    Boolean(m.emailSent), m.status || 'new', date(m.createdAt), date(m.updatedAt)],
                id(m._id)
            );
        }

        for (const e of data.processedwebhookevents) {
            await insert(
                'processed_webhook_events',
                `INSERT INTO processed_webhook_events (event_id, event, created_at) VALUES ($1,$2,COALESCE($3, now()))
                 ON CONFLICT DO NOTHING`,
                [e.eventId, e.event, date(e.createdAt)],
                e.eventId
            );
        }
    });

    await mongo.close();
    console.log('\nImport finished:');
    for (const [table, { imported, skipped }] of Object.entries(stats)) {
        console.log(`  ${table.padEnd(24)} imported ${imported}${skipped ? `, skipped ${skipped}` : ''}`);
    }
};

run()
    .catch((error) => {
        console.error('Import failed (nothing was written):', error.message);
        process.exitCode = 1;
    })
    .finally(() => db.close());
