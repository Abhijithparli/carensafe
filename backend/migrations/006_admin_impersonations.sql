-- "View as customer" audit log: one row each time an admin starts a view-only session as a customer
-- (POST /api/admin/users/:userId/impersonate). Rows are never updated; they stay when either account is deleted
-- (the names are copied in so the history remains readable).

CREATE TABLE admin_impersonations (
    id           text PRIMARY KEY DEFAULT gen_object_id(),
    admin_id     text REFERENCES users (id) ON DELETE SET NULL,
    admin_name   text NOT NULL,
    admin_email  text NOT NULL,
    user_id      text REFERENCES users (id) ON DELETE SET NULL,
    user_email   text NOT NULL,
    ip           text,
    user_agent   text,
    expires_at   timestamptz NOT NULL,
    created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX admin_impersonations_user_idx ON admin_impersonations (user_id, created_at DESC);
CREATE INDEX admin_impersonations_admin_idx ON admin_impersonations (admin_id, created_at DESC);
