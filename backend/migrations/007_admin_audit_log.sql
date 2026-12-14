-- Admin audit log: one row per admin operation that changes data (and per export / login), written by
-- middlewares/adminAudit.middleware.js. Append-only: the API never updates or deletes rows. Admin names / emails and
-- a label for the target are copied in, so entries stay readable after accounts or records are deleted.
-- Replaces admin_impersonations (006): its rows are moved here as 'user.impersonate'.

CREATE TABLE admin_audit_log (
    id            text PRIMARY KEY DEFAULT gen_object_id(),
    admin_id      text REFERENCES users (id) ON DELETE SET NULL,
    admin_name    text,
    admin_email   text,
    -- Stable key from config/audit.js, e.g. 'user.update', 'order.status', 'admin.login_failed'
    action        text NOT NULL,
    -- 'user' | 'product' | 'order' | 'role' | 'tag' | 'member' | 'bonus' | 'report' | 'system' | 'admin'
    target_type   text,
    target_id     text,
    target_label  text,
    -- What changed: { changes: { field: { from, to } } } and / or the request's fields (secrets removed)
    details       jsonb NOT NULL DEFAULT '{}'::jsonb,
    status_code   integer,
    ip            text,
    user_agent    text,
    created_at    timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now())
);

CREATE INDEX admin_audit_log_created_idx ON admin_audit_log (created_at DESC, id DESC);
CREATE INDEX admin_audit_log_action_idx ON admin_audit_log (action, created_at DESC);
CREATE INDEX admin_audit_log_admin_idx ON admin_audit_log (admin_id, created_at DESC);
CREATE INDEX admin_audit_log_target_idx ON admin_audit_log (target_type, target_id, created_at DESC);

INSERT INTO admin_audit_log (admin_id, admin_name, admin_email, action, target_type, target_id, target_label, details, status_code, ip, user_agent, created_at)
SELECT admin_id, admin_name, admin_email, 'user.impersonate', 'user', user_id, user_email,
       jsonb_build_object('expiresAt', expires_at), 201, ip, user_agent, created_at
FROM admin_impersonations;

DROP TABLE admin_impersonations;
