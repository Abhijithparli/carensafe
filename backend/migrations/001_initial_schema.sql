-- CareNSafe initial PostgreSQL schema (migrated from MongoDB).
--
-- Ids are 24-character hex strings (MongoDB ObjectId format): the API validates ids as 24 hex chars, Razorpay refund
-- notes carry `refund:<orderId>:<itemId>`, and data imported from MongoDB keeps its original ids.
-- Money: product / order prices in rupees (numeric(12,2)); wallet and payment amounts in integer paise (bigint).

-- ObjectId-like id: 4-byte seconds timestamp + 8 random bytes (roughly time-ordered, like ObjectId)
CREATE FUNCTION gen_object_id() RETURNS text
LANGUAGE sql VOLATILE AS $$
    SELECT lpad(to_hex(floor(extract(epoch FROM clock_timestamp()))::bigint), 8, '0')
        || substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)
$$;

-- updated_at at millisecond precision (JavaScript Dates), strictly increasing on every update, so optimistic
-- concurrency checks (`WHERE updated_at = <value read>`) always notice a change
CREATE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := GREATEST(
        date_trunc('milliseconds', clock_timestamp()),
        OLD.updated_at + interval '1 millisecond'
    );
    RETURN NEW;
END;
$$;

-- ── Users ────────────────────────────────────────────────────────────────────────────────────────────────

CREATE TABLE users (
    id                  text PRIMARY KEY DEFAULT gen_object_id(),
    first_name          text NOT NULL CHECK (btrim(first_name) <> ''),
    last_name           text,
    email               text NOT NULL CHECK (email = lower(btrim(email)) AND email <> ''),
    -- Google-only accounts have no password
    password            text,
    google_id           text,
    auth_provider       text NOT NULL DEFAULT 'local' CHECK (auth_provider IN ('local', 'google')),
    phone               text,
    is_blocked          boolean NOT NULL DEFAULT false,
    avatar_url          text,
    avatar_public_id    text,
    is_admin            boolean NOT NULL DEFAULT false,
    -- Sessions (access / refresh tokens) issued before this moment are rejected
    tokens_valid_after  timestamptz,
    created_at          timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at          timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    CONSTRAINT users_email_key UNIQUE (email),
    CONSTRAINT users_google_id_key UNIQUE (google_id),
    CONSTRAINT users_password_required CHECK (auth_provider <> 'local' OR password IS NOT NULL)
);
CREATE INDEX users_created_at_idx ON users (created_at DESC) WHERE NOT is_admin;
CREATE TRIGGER users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Products ─────────────────────────────────────────────────────────────────────────────────────────────

CREATE TABLE products (
    id           text PRIMARY KEY DEFAULT gen_object_id(),
    name         text NOT NULL CHECK (btrim(name) <> ''),
    description  text NOT NULL,
    is_active    boolean NOT NULL DEFAULT true,
    created_at   timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at   timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now())
);
CREATE INDEX products_active_created_idx ON products (is_active, created_at DESC);
CREATE INDEX products_active_name_idx ON products (is_active, lower(name));
CREATE TRIGGER products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- One row per size / pack. Keyed by (product_id, id): a few legacy MongoDB products share variant ids.
CREATE TABLE product_variants (
    product_id  text NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    id          text NOT NULL DEFAULT gen_object_id(),
    position    integer NOT NULL,
    name        text NOT NULL,
    size        text NOT NULL,
    price       numeric(12, 2) NOT NULL CHECK (price >= 0),
    stock       integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
    -- [{ _id, url, publicId }]
    images      jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(images) = 'array'),
    is_active   boolean NOT NULL DEFAULT true,
    PRIMARY KEY (product_id, id)
);
CREATE INDEX product_variants_low_stock_idx ON product_variants (stock) WHERE is_active;

-- ── Addresses ────────────────────────────────────────────────────────────────────────────────────────────

CREATE TABLE addresses (
    id                 text PRIMARY KEY DEFAULT gen_object_id(),
    user_id            text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    full_name          text NOT NULL,
    phone              text NOT NULL CHECK (phone ~ '^[6-9][0-9]{9}$'),
    line1              text NOT NULL,
    line2              text,
    landmark           text,
    city               text NOT NULL,
    district           text,
    state              text NOT NULL,
    pincode            text NOT NULL CHECK (pincode ~ '^[1-9][0-9]{5}$'),
    country            text NOT NULL DEFAULT 'India',
    type               text NOT NULL DEFAULT 'Home' CHECK (type IN ('Home', 'Work', 'Other')),
    is_default         boolean NOT NULL DEFAULT false,
    -- Optional map pin
    longitude          double precision CHECK (longitude BETWEEN -180 AND 180),
    latitude           double precision CHECK (latitude BETWEEN -90 AND 90),
    formatted_address  text,
    created_at         timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at         timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    CHECK ((longitude IS NULL) = (latitude IS NULL))
);
CREATE INDEX addresses_user_idx ON addresses (user_id, is_default DESC, created_at DESC);
-- At most one default address per user
CREATE UNIQUE INDEX addresses_one_default_idx ON addresses (user_id) WHERE is_default;
CREATE TRIGGER addresses_updated_at BEFORE UPDATE ON addresses FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Cart and wishlist ────────────────────────────────────────────────────────────────────────────────────
-- No foreign key to products: a line whose product was deleted is still listed (as unavailable).

CREATE TABLE cart_items (
    id          text PRIMARY KEY DEFAULT gen_object_id(),
    user_id     text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    product_id  text NOT NULL,
    variant_id  text NOT NULL,
    quantity    integer NOT NULL CHECK (quantity >= 1),
    added_at    timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    CONSTRAINT cart_items_user_product_variant_key UNIQUE (user_id, product_id, variant_id)
);

CREATE TABLE wishlist_items (
    id          text PRIMARY KEY DEFAULT gen_object_id(),
    user_id     text NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    product_id  text NOT NULL,
    variant_id  text NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at  timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    CONSTRAINT wishlist_items_user_product_variant_key UNIQUE (user_id, product_id, variant_id)
);
CREATE INDEX wishlist_items_user_created_idx ON wishlist_items (user_id, created_at DESC);

-- ── Orders ───────────────────────────────────────────────────────────────────────────────────────────────

CREATE TABLE orders (
    id                     text PRIMARY KEY DEFAULT gen_object_id(),
    user_id                text NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    -- CNS-20261004-4821
    order_number           text NOT NULL,
    -- Snapshot of the chosen address
    shipping_address       jsonb NOT NULL,
    -- Pricing, in rupees
    subtotal               numeric(12, 2) NOT NULL CHECK (subtotal >= 0),
    discount               numeric(12, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
    shipping               numeric(12, 2) NOT NULL DEFAULT 0 CHECK (shipping >= 0),
    total                  numeric(12, 2) NOT NULL CHECK (total >= 0),
    refundable_amount      numeric(12, 2) NOT NULL DEFAULT 0 CHECK (refundable_amount >= 0),
    refunded_amount        numeric(12, 2) NOT NULL DEFAULT 0 CHECK (refunded_amount >= 0),
    payment_method         text NOT NULL CHECK (payment_method IN ('cod', 'razorpay', 'wallet')),
    -- How a prepaid order was paid and what went back, in paise
    wallet_paise           bigint NOT NULL DEFAULT 0 CHECK (wallet_paise >= 0),
    online_paise           bigint NOT NULL DEFAULT 0 CHECK (online_paise >= 0),
    refunded_wallet_paise  bigint NOT NULL DEFAULT 0 CHECK (refunded_wallet_paise >= 0),
    refunded_online_paise  bigint NOT NULL DEFAULT 0 CHECK (refunded_online_paise >= 0),
    payment_ref            text,
    idempotency_key        text,
    expires_at             timestamptz,
    payment_status         text NOT NULL DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded', 'partially_refunded')),
    order_status           text NOT NULL DEFAULT 'pending' CHECK (order_status IN (
        'pending', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'partially_cancelled',
        'return_requested', 'returned', 'partially_returned', 'pending_payment', 'payment_failed', 'payment_expired'
    )),
    -- { courier, trackingNumber, trackingUrl, expectedDelivery }
    tracking               jsonb,
    delivered_at           timestamptz,
    cancelled_at           timestamptz,
    razorpay_order_id      text,
    razorpay_payment_id    text,
    created_at             timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at             timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    CONSTRAINT orders_order_number_key UNIQUE (order_number)
);
-- One order per checkout attempt
CREATE UNIQUE INDEX orders_user_idempotency_key_idx ON orders (user_id, idempotency_key) WHERE idempotency_key IS NOT NULL;
CREATE INDEX orders_user_created_idx ON orders (user_id, created_at DESC, id DESC);
CREATE INDEX orders_status_created_idx ON orders (order_status, created_at DESC);
CREATE INDEX orders_created_idx ON orders (created_at DESC, id DESC);
CREATE INDEX orders_pending_expiry_idx ON orders (expires_at) WHERE order_status = 'pending_payment';
CREATE INDEX orders_razorpay_order_idx ON orders (razorpay_order_id) WHERE razorpay_order_id IS NOT NULL;
CREATE INDEX orders_sale_date_idx ON orders ((COALESCE(delivered_at, created_at))) WHERE order_status IN ('delivered', 'partially_returned');
CREATE TRIGGER orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- One line per product variant, snapshotted at order time (no foreign key: products can be deleted later)
CREATE TABLE order_items (
    id            text PRIMARY KEY DEFAULT gen_object_id(),
    order_id      text NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    position      integer NOT NULL,
    product_id    text NOT NULL,
    variant_id    text NOT NULL,
    name          text NOT NULL,
    image         text,
    size          text,
    pieces        integer,
    price         numeric(12, 2) NOT NULL CHECK (price >= 0),
    mrp           numeric(12, 2) NOT NULL CHECK (mrp >= 0),
    quantity      integer NOT NULL CHECK (quantity >= 1),
    line_total    numeric(12, 2) NOT NULL CHECK (line_total >= 0),
    status        text NOT NULL DEFAULT 'active' CHECK (status IN (
        'active', 'cancelled', 'return_requested', 'return_approved', 'return_rejected', 'returned'
    )),
    -- { reason, note, cancelledBy, at }
    cancellation  jsonb,
    -- { reason, note, packUnopenedConfirmed, requestedAt, decidedAt, decision, adminReason, receivedAt }
    return_info   jsonb,
    -- { amount, walletPaise, onlinePaise, onlineDestination, onlineStatus, creditedAt, walletTransaction, razorpayRefundId }
    refund        jsonb,
    CONSTRAINT order_items_order_position_key UNIQUE (order_id, position)
);
CREATE INDEX order_items_open_returns_idx ON order_items (status) WHERE status IN ('return_requested', 'return_approved');

CREATE TABLE order_status_history (
    id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id  text NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    status    text NOT NULL,
    note      text,
    by        text NOT NULL CHECK (by IN ('user', 'admin', 'system')),
    at        timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now())
);
CREATE INDEX order_status_history_order_idx ON order_status_history (order_id, id);

-- ── Wallets ──────────────────────────────────────────────────────────────────────────────────────────────

CREATE TABLE wallets (
    id          text PRIMARY KEY DEFAULT gen_object_id(),
    user_id     text NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    balance     bigint NOT NULL DEFAULT 0 CHECK (balance >= 0),
    created_at  timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at  timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    CONSTRAINT wallets_user_id_key UNIQUE (user_id)
);
CREATE TRIGGER wallets_updated_at BEFORE UPDATE ON wallets FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE wallet_transactions (
    id               text PRIMARY KEY DEFAULT gen_object_id(),
    user_id          text NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    type             text NOT NULL CHECK (type IN ('credit', 'debit')),
    amount           bigint NOT NULL CHECK (amount >= 1),
    source           text NOT NULL CHECK (source IN ('refund', 'topup', 'order_payment', 'adjustment')),
    order_id         text REFERENCES orders (id) ON DELETE SET NULL DEFERRABLE INITIALLY IMMEDIATE,
    order_item_id    text,
    description      text,
    balance_after    bigint NOT NULL CHECK (balance_after >= 0),
    status           text NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'pending', 'failed')),
    -- e.g. refund:<orderId>:<itemId>:wallet: makes each credit / debit happen once
    idempotency_key  text NOT NULL,
    created_at       timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at       timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    CONSTRAINT wallet_transactions_idempotency_key_key UNIQUE (idempotency_key)
);
CREATE INDEX wallet_transactions_user_created_idx ON wallet_transactions (user_id, created_at DESC, id DESC);
CREATE TRIGGER wallet_transactions_updated_at BEFORE UPDATE ON wallet_transactions FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Payments (Razorpay) ──────────────────────────────────────────────────────────────────────────────────

CREATE TABLE payments (
    id                     text PRIMARY KEY DEFAULT gen_object_id(),
    user_id                text NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    purpose                text NOT NULL CHECK (purpose IN ('order', 'wallet_topup')),
    order_id               text REFERENCES orders (id) ON DELETE RESTRICT DEFERRABLE INITIALLY IMMEDIATE,
    wallet_transaction_id  text REFERENCES wallet_transactions (id) ON DELETE SET NULL DEFERRABLE INITIALLY IMMEDIATE,
    -- paise
    amount                 bigint NOT NULL CHECK (amount >= 100),
    currency               text NOT NULL DEFAULT 'INR',
    razorpay_order_id      text NOT NULL,
    razorpay_payment_id    text,
    status                 text NOT NULL DEFAULT 'created' CHECK (status IN (
        'created', 'attempted', 'authorized', 'captured', 'failed', 'refunded', 'partially_refunded', 'expired'
    )),
    method                 text,
    refunded_paise         bigint NOT NULL DEFAULT 0 CHECK (refunded_paise >= 0),
    captured_at            timestamptz,
    mode                   text NOT NULL CHECK (mode IN ('test', 'live')),
    expires_at             timestamptz,
    created_at             timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at             timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    CONSTRAINT payments_razorpay_order_id_key UNIQUE (razorpay_order_id),
    CONSTRAINT payments_razorpay_payment_id_key UNIQUE (razorpay_payment_id)
);
CREATE INDEX payments_user_created_idx ON payments (user_id, created_at DESC);
CREATE INDEX payments_order_created_idx ON payments (order_id, created_at DESC) WHERE order_id IS NOT NULL;
CREATE INDEX payments_stale_topups_idx ON payments (expires_at) WHERE purpose = 'wallet_topup' AND status IN ('created', 'attempted');
CREATE TRIGGER payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION set_updated_at();

ALTER TABLE orders
    ADD CONSTRAINT orders_payment_ref_fkey FOREIGN KEY (payment_ref) REFERENCES payments (id)
    ON DELETE SET NULL DEFERRABLE INITIALLY IMMEDIATE;

-- Every payment attempt Razorpay told us about (success, failure, duplicate, mismatch)
CREATE TABLE payment_attempts (
    id                   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    payment_id           text NOT NULL REFERENCES payments (id) ON DELETE CASCADE,
    razorpay_payment_id  text,
    status               text,
    method               text,
    error_code           text,
    error_description    text,
    error_reason         text,
    error_source         text,
    error_step           text,
    at                   timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now())
);
CREATE INDEX payment_attempts_payment_idx ON payment_attempts (payment_id, id);

-- Refunds of money received through Razorpay. 'source' refunds: queued → processing → pending → processed / failed
CREATE TABLE payment_refunds (
    id                   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    payment_id           text NOT NULL REFERENCES payments (id) ON DELETE CASCADE,
    key                  text NOT NULL,
    razorpay_payment_id  text,
    refund_id            text,
    amount               bigint NOT NULL CHECK (amount >= 1),
    status               text NOT NULL CHECK (status IN ('queued', 'processing', 'pending', 'processed', 'failed')),
    destination          text NOT NULL CHECK (destination IN ('wallet', 'source')),
    reason               text,
    tries                integer NOT NULL DEFAULT 0,
    last_error           text,
    at                   timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    processed_at         timestamptz,
    CONSTRAINT payment_refunds_payment_key_key UNIQUE (payment_id, key)
);
CREATE INDEX payment_refunds_open_idx ON payment_refunds (payment_id) WHERE status IN ('queued', 'pending');

-- Razorpay webhook events already applied (written in the same transaction as their effects). Kept 30 days.
CREATE TABLE processed_webhook_events (
    event_id    text PRIMARY KEY,
    event       text NOT NULL,
    created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX processed_webhook_events_created_idx ON processed_webhook_events (created_at);

-- ── Contact page ─────────────────────────────────────────────────────────────────────────────────────────

CREATE TABLE contact_messages (
    id            text PRIMARY KEY DEFAULT gen_object_id(),
    name          text NOT NULL,
    email         text NOT NULL,
    phone         text,
    topic         text NOT NULL,
    order_number  text,
    message       text NOT NULL,
    user_id       text REFERENCES users (id) ON DELETE SET NULL,
    email_sent    boolean NOT NULL DEFAULT false,
    status        text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
    created_at    timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at    timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now())
);
CREATE INDEX contact_messages_created_idx ON contact_messages (created_at DESC);
CREATE INDEX contact_messages_email_idx ON contact_messages (email, created_at DESC);
CREATE TRIGGER contact_messages_updated_at BEFORE UPDATE ON contact_messages FOR EACH ROW EXECUTE FUNCTION set_updated_at();
