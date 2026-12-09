-- MLM network: ranked roles, tags, and members arranged in a tree stored as a NESTED SET.
--
-- Nested set: every member has lft < rgt; a member's whole downline is exactly the members with
-- lft BETWEEN member.lft AND member.rgt, and its upline the members with lft < member.lft AND rgt > member.rgt.
-- The network is a forest (several top-level members) sharing one numbering space, so lft / rgt values are unique
-- across the whole table. Every change to lft / rgt goes through network.repository.js under one advisory lock.

-- Network accounts can log in (to see their network) but can't purchase yet
ALTER TABLE users
    ADD COLUMN account_type text NOT NULL DEFAULT 'customer' CHECK (account_type IN ('customer', 'network'));

-- Admin-defined roles. rank 1 is the top; a member can only be placed under a member of a better (lower) rank.
CREATE TABLE network_roles (
    id           text PRIMARY KEY DEFAULT gen_object_id(),
    name         text NOT NULL CHECK (btrim(name) <> ''),
    rank         integer NOT NULL CHECK (rank BETWEEN 1 AND 100),
    description  text,
    created_at   timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at   timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now())
);
CREATE UNIQUE INDEX network_roles_name_key ON network_roles (lower(name));
CREATE TRIGGER network_roles_updated_at BEFORE UPDATE ON network_roles FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE network_tags (
    id          text PRIMARY KEY DEFAULT gen_object_id(),
    name        text NOT NULL CHECK (btrim(name) <> ''),
    -- One of a fixed palette (the UI maps it to classes)
    color       text NOT NULL DEFAULT 'slate'
        CHECK (color IN ('slate', 'indigo', 'emerald', 'amber', 'rose', 'sky', 'violet', 'pink')),
    created_at  timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    updated_at  timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now())
);
CREATE UNIQUE INDEX network_tags_name_key ON network_tags (lower(name));
CREATE TRIGGER network_tags_updated_at BEFORE UPDATE ON network_tags FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE network_members (
    user_id         text PRIMARY KEY REFERENCES users (id) ON DELETE RESTRICT,
    role_id         text NOT NULL REFERENCES network_roles (id) ON DELETE RESTRICT,
    -- The sponsor (direct parent); NULL for a top-level member. Kept alongside lft / rgt for direct-children lookups.
    parent_user_id  text REFERENCES network_members (user_id) ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,
    -- Briefly negative while a subtree is being moved (inside the locked transaction only)
    lft             integer NOT NULL,
    rgt             integer NOT NULL,
    -- 0 for top-level members
    depth           integer NOT NULL CHECK (depth >= 0),
    joined_at       timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    created_by      text REFERENCES users (id) ON DELETE SET NULL,
    updated_at      timestamptz NOT NULL DEFAULT date_trunc('milliseconds', now()),
    CHECK (lft < rgt),
    CHECK (parent_user_id IS DISTINCT FROM user_id),
    -- Deferred: shifting boundaries in one UPDATE passes through duplicate values mid-statement
    CONSTRAINT network_members_lft_key UNIQUE (lft) DEFERRABLE INITIALLY DEFERRED,
    CONSTRAINT network_members_rgt_key UNIQUE (rgt) DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX network_members_lft_rgt_idx ON network_members (lft, rgt);
CREATE INDEX network_members_parent_idx ON network_members (parent_user_id, lft);
CREATE INDEX network_members_role_idx ON network_members (role_id);
CREATE TRIGGER network_members_updated_at BEFORE UPDATE ON network_members FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE network_member_tags (
    user_id  text NOT NULL REFERENCES network_members (user_id) ON DELETE CASCADE,
    tag_id   text NOT NULL REFERENCES network_tags (id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, tag_id)
);
CREATE INDEX network_member_tags_tag_idx ON network_member_tags (tag_id);
