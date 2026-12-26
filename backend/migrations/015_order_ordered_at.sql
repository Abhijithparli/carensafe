-- Admin tick on the orders page: when this order was marked as "ordered" (NULL = still to order). Purely additive and only
-- for the admin: it changes neither the order status nor anything the customer sees.
ALTER TABLE orders ADD COLUMN ordered_at timestamptz;
