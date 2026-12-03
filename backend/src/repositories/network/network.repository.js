const { query } = require('../../db');
const { compact, containsPattern, paginated, offsetOf } = require('../../db/helpers');

/**
 * The MLM network: ranked roles, tags, and members in a tree stored as a NESTED SET (see migrations/002_network.sql).
 *
 *   downline of M:  lft BETWEEN M.lft AND M.rgt        (M itself included)
 *   upline of M:    lft < M.lft AND rgt > M.rgt         (ORDER BY lft = from the top down to the sponsor)
 *   downline size:  (M.rgt - M.lft - 1) / 2
 *
 * Every method that changes lft / rgt must run inside a transaction that called lockTree() first: the lock
 * serializes tree edits, so two edits never renumber the tree at the same time.
 */

// Any constant: the transaction-scoped advisory lock of the network tree
const TREE_LOCK_ID = 727_150_002;

const MEMBER_COLUMNS = `
           m.user_id, m.role_id, m.parent_user_id, m.lft, m.rgt, m.depth, m.joined_at, m.updated_at,
           u.first_name, u.last_name, u.email, u.phone, u.avatar_url, u.is_blocked, u.account_type,
           r.name AS role_name, r.rank AS role_rank, r.color AS role_color,
           COALESCE((
               SELECT jsonb_agg(jsonb_build_object('_id', t.id, 'name', t.name, 'color', t.color) ORDER BY lower(t.name))
               FROM network_member_tags mt JOIN network_tags t ON t.id = mt.tag_id
               WHERE mt.user_id = m.user_id
           ), '[]'::jsonb) AS tags,
           (SELECT count(*) FROM network_members c WHERE c.parent_user_id = m.user_id) AS direct_count`;
const MEMBER_FROM = `
    FROM network_members m
    JOIN users u ON u.id = m.user_id
    JOIN network_roles r ON r.id = m.role_id`;
const MEMBER_SELECT = `SELECT ${MEMBER_COLUMNS} ${MEMBER_FROM}`;

// Member list / export ordering (whitelisted keys only)
const MEMBER_SORTS = {
    name: "lower(u.first_name), lower(COALESCE(u.last_name, '')), m.user_id",
    joined_desc: 'm.joined_at DESC, m.user_id',
    joined_asc: 'm.joined_at ASC, m.user_id',
    team_desc: "(m.rgt - m.lft) DESC, lower(u.first_name), m.user_id",
    // Pre-order: each member followed by their downline (reads like the tree)
    tree: 'm.lft ASC'
};

/**
 * WHERE / JOIN for the member list and export. filters:
 *   search (name / email / phone, literal), roleId, tagId, status ('active' | 'blocked'), accountType ('network' |
 *   'customer'), joinedFrom / joinedTo ('YYYY-MM-DD', India days, inclusive), downlineOf (userId) with levels
 *   (1 = direct members only; empty = the whole downline)
 * Downline via the nested set: lft strictly inside the anchor's (lft, rgt), depth within anchor.depth + levels.
 */
const buildMemberFilters = (filters, params) => {
    const add = (value) => {
        params.push(value);
        return `$${params.length}`;
    };
    const where = ['TRUE'];
    let anchorJoin = '';
    const text = String(filters.search || '').trim();
    if (text) {
        const pattern = add(containsPattern(text));
        where.push(`(u.first_name ILIKE ${pattern} OR u.last_name ILIKE ${pattern} OR u.email ILIKE ${pattern}
            OR u.phone ILIKE ${pattern} OR (u.first_name || ' ' || COALESCE(u.last_name, '')) ILIKE ${pattern})`);
    }
    if (filters.roleId) where.push(`m.role_id = ${add(String(filters.roleId))}`);
    if (filters.tagId) where.push(`EXISTS (SELECT 1 FROM network_member_tags ft WHERE ft.user_id = m.user_id AND ft.tag_id = ${add(String(filters.tagId))})`);
    if (filters.status === 'active') where.push('NOT u.is_blocked');
    if (filters.status === 'blocked') where.push('u.is_blocked');
    if (filters.accountType) where.push(`u.account_type = ${add(filters.accountType)}`);
    if (filters.joinedFrom) where.push(`m.joined_at >= (${add(filters.joinedFrom)}::date)::timestamp AT TIME ZONE 'Asia/Kolkata'`);
    if (filters.joinedTo) where.push(`m.joined_at < (${add(filters.joinedTo)}::date + 1)::timestamp AT TIME ZONE 'Asia/Kolkata'`);
    if (filters.downlineOf) {
        anchorJoin = `CROSS JOIN (SELECT lft, rgt, depth FROM network_members WHERE user_id = ${add(String(filters.downlineOf))}) anchor`;
        where.push('m.lft > anchor.lft AND m.lft < anchor.rgt');
        if (filters.levels) where.push(`m.depth <= anchor.depth + ${add(Number(filters.levels))}`);
    }
    return { anchorJoin, where: where.join(' AND '), hasAnchor: Boolean(filters.downlineOf) };
};

// List / export columns on top of MEMBER_COLUMNS: sponsor, who referred them, level below the downline anchor
const listColumns = (hasAnchor) => `${MEMBER_COLUMNS},
           su.first_name AS sponsor_first_name, su.last_name AS sponsor_last_name,
           rb.first_name AS referred_by_first_name, rb.last_name AS referred_by_last_name,
           ${hasAnchor ? 'm.depth - anchor.depth' : 'NULL::int'} AS relative_level`;
const LIST_JOINS = `
    LEFT JOIN users su ON su.id = m.parent_user_id
    LEFT JOIN users rb ON rb.id = u.referred_by`;

// toMember is defined below; this only runs at query time
const withListExtras = (row) => {
    const member = toMember(row);
    return compact({
        ...member,
        sponsor: row.parent_user_id ? compact({ userId: row.parent_user_id, firstName: row.sponsor_first_name, lastName: row.sponsor_last_name }) : null,
        referredBy: row.referred_by_first_name ? compact({ firstName: row.referred_by_first_name, lastName: row.referred_by_last_name }) : null,
        relativeLevel: row.relative_level
    });
};

// Admin view of a member (contact details included)
const toMember = (row) =>
    row
        ? compact({
            userId: row.user_id,
            firstName: row.first_name,
            lastName: row.last_name,
            email: row.email,
            phone: row.phone,
            avatarUrl: row.avatar_url,
            isBlocked: row.is_blocked,
            accountType: row.account_type,
            role: { _id: row.role_id, name: row.role_name, rank: row.role_rank, color: row.role_color },
            tags: row.tags || [],
            parentId: row.parent_user_id,
            depth: row.depth,
            directCount: row.direct_count,
            downlineCount: (row.rgt - row.lft - 1) / 2,
            joinedAt: row.joined_at
        })
        : null;

// A member's own "My Network" view of other members: no email / phone of the downline
const toPublicMember = (row) => {
    const member = toMember(row);
    if (!member) return null;
    const { email, phone, isBlocked, accountType, ...rest } = member;
    return rest;
};

const toRole = (row) =>
    compact({
        _id: row.id,
        name: row.name,
        rank: row.rank,
        color: row.color,
        description: row.description,
        isReferralRole: row.is_referral_role,
        memberCount: row.member_count,
        createdAt: row.created_at,
        updatedAt: row.updated_at
    });

const toTag = (row) =>
    compact({ _id: row.id, name: row.name, color: row.color, memberCount: row.member_count, createdAt: row.created_at });

// Shifting boundaries: lft and rgt always change in the SAME statement (CASE), so every row keeps lft < rgt (the
// check constraint is evaluated per row, per statement)

// Opens a gap of `width` at `position`: everything at or right of it moves right
const openGap = (position, width, session) =>
    query(
        `UPDATE network_members
         SET lft = CASE WHEN lft > $1 THEN lft + $2 ELSE lft END,
             rgt = CASE WHEN rgt >= $1 THEN rgt + $2 ELSE rgt END
         WHERE rgt >= $1`,
        [position, width],
        session
    );

// Closes the gap of `width` left after `edge` (the old rgt of what was removed / moved away)
const closeGap = (edge, width, session) =>
    query(
        `UPDATE network_members
         SET lft = CASE WHEN lft > $1 THEN lft - $2 ELSE lft END,
             rgt = CASE WHEN rgt > $1 THEN rgt - $2 ELSE rgt END
         WHERE rgt > $1`,
        [edge, width],
        session
    );

// The raw tree position of a member (lft, rgt, depth, parent), or null
const findPosition = async (userId, session) => {
    const { rows } = await query(
        `SELECT m.user_id, m.parent_user_id, m.lft, m.rgt, m.depth, m.role_id, r.rank AS role_rank
         FROM network_members m JOIN network_roles r ON r.id = m.role_id WHERE m.user_id = $1`,
        [String(userId)],
        session
    );
    return rows[0] || null;
};

class NetworkRepository {
    toPublicMember(row) {
        return toPublicMember(row);
    }

    // ── Lock ──────────────────────────────────────────────────────────────────────────────────────────────

    async lockTree(session) {
        await query('SELECT pg_advisory_xact_lock($1)', [TREE_LOCK_ID], session);
    }

    // ── Roles ─────────────────────────────────────────────────────────────────────────────────────────────

    async listRoles() {
        const { rows } = await query(
            `SELECT r.*, (SELECT count(*) FROM network_members m WHERE m.role_id = r.id) AS member_count
             FROM network_roles r ORDER BY r.rank ASC, lower(r.name) ASC`
        );
        return rows.map(toRole);
    }

    async findRoleById(roleId, session) {
        const { rows } = await query('SELECT * FROM network_roles WHERE id = $1', [String(roleId)], session);
        return rows[0] ? toRole(rows[0]) : null;
    }

    // Fails with a unique violation on network_roles_name_key for a duplicate name (case-insensitive)
    async createRole({ name, rank, description, color }) {
        const { rows } = await query(
            'INSERT INTO network_roles (name, rank, description, color) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, rank, description || null, color]
        );
        return toRole(rows[0]);
    }

    async updateRole(roleId, { name, rank, description, color }, session) {
        const { rows } = await query(
            `UPDATE network_roles SET
                name = COALESCE($2, name),
                rank = COALESCE($3, rank),
                description = CASE WHEN $4::boolean THEN $5 ELSE description END,
                color = COALESCE($6, color)
             WHERE id = $1 RETURNING *`,
            [String(roleId), name ?? null, rank ?? null, description !== undefined, description || null, color ?? null],
            session
        );
        return rows[0] ? toRole(rows[0]) : null;
    }

    // Members whose placement would break the rank rule if `roleId` had `rank`: a parent not ranked above them, or a
    // child not ranked below them. [{ userId, firstName, lastName }]
    // The role referred customers get (null when none is marked)
    async findReferralRole(session) {
        const { rows } = await query('SELECT * FROM network_roles WHERE is_referral_role', [], session);
        return rows[0] ? toRole(rows[0]) : null;
    }

    // Marks one role as the referral role (unmarking any other), or unmarks `roleId`
    async setReferralRole(roleId, isReferralRole, session) {
        if (isReferralRole) {
            await query('UPDATE network_roles SET is_referral_role = false WHERE is_referral_role AND id <> $1', [String(roleId)], session);
        }
        await query('UPDATE network_roles SET is_referral_role = $2 WHERE id = $1', [String(roleId), Boolean(isReferralRole)], session);
    }

    async findRankConflicts(roleId, rank, session) {
        const { rows } = await query(
            `SELECT DISTINCT u.id, u.first_name, u.last_name
             FROM network_members m JOIN users u ON u.id = m.user_id
             WHERE m.role_id = $1 AND (
                EXISTS (SELECT 1 FROM network_members p JOIN network_roles pr ON pr.id = p.role_id
                        WHERE p.user_id = m.parent_user_id AND p.role_id <> $1 AND pr.rank >= $2)
                OR EXISTS (SELECT 1 FROM network_members c JOIN network_roles cr ON cr.id = c.role_id
                           WHERE c.parent_user_id = m.user_id AND c.role_id <> $1 AND cr.rank <= $2)
             )
             LIMIT 5`,
            [String(roleId), rank],
            session
        );
        return rows.map((row) => ({ userId: row.id, firstName: row.first_name, lastName: row.last_name }));
    }

    async countMembersWithRole(roleId) {
        const { rows } = await query('SELECT count(*) AS total FROM network_members WHERE role_id = $1', [String(roleId)]);
        return rows[0].total;
    }

    async deleteRole(roleId) {
        const { rowCount } = await query('DELETE FROM network_roles WHERE id = $1', [String(roleId)]);
        return rowCount;
    }

    // ── Tags ──────────────────────────────────────────────────────────────────────────────────────────────

    async listTags() {
        const { rows } = await query(
            `SELECT t.*, (SELECT count(*) FROM network_member_tags mt WHERE mt.tag_id = t.id) AS member_count
             FROM network_tags t ORDER BY lower(t.name)`
        );
        return rows.map(toTag);
    }

    async countTags(tagIds, session) {
        if (tagIds.length === 0) return 0;
        const { rows } = await query('SELECT count(*) AS total FROM network_tags WHERE id = ANY($1::text[])', [tagIds], session);
        return rows[0].total;
    }

    // Fails with a unique violation on network_tags_name_key for a duplicate name (case-insensitive)
    async createTag({ name, color }) {
        const { rows } = await query('INSERT INTO network_tags (name, color) VALUES ($1, $2) RETURNING *', [name, color || 'slate']);
        return toTag(rows[0]);
    }

    async updateTag(tagId, { name, color }) {
        const { rows } = await query(
            'UPDATE network_tags SET name = COALESCE($2, name), color = COALESCE($3, color) WHERE id = $1 RETURNING *',
            [String(tagId), name ?? null, color ?? null]
        );
        return rows[0] ? toTag(rows[0]) : null;
    }

    // Removes it from every member too
    async deleteTag(tagId) {
        const { rowCount } = await query('DELETE FROM network_tags WHERE id = $1', [String(tagId)]);
        return rowCount;
    }

    // ── Members: reads ────────────────────────────────────────────────────────────────────────────────────

    async findMember(userId, session) {
        const { rows } = await query(`${MEMBER_SELECT} WHERE m.user_id = $1`, [String(userId)], session);
        return toMember(rows[0]);
    }

    findPosition(userId, session) {
        return findPosition(userId, session);
    }

    // Direct children of a member (top-level members when parentId is null), in tree order
    async findChildren(parentId, { limit = 200 } = {}) {
        const { rows } = parentId
            ? await query(`${MEMBER_SELECT} WHERE m.parent_user_id = $1 ORDER BY m.lft LIMIT $2`, [String(parentId), limit])
            : await query(`${MEMBER_SELECT} WHERE m.parent_user_id IS NULL ORDER BY m.lft LIMIT $1`, [limit]);
        return rows.map(toMember);
    }

    // The upline: from the top-level member down to the direct sponsor
    async findAncestors(userId) {
        const { rows } = await query(
            `${MEMBER_SELECT}
             WHERE m.lft < (SELECT lft FROM network_members WHERE user_id = $1)
               AND m.rgt > (SELECT rgt FROM network_members WHERE user_id = $1)
             ORDER BY m.lft`,
            [String(userId)]
        );
        return rows.map(toMember);
    }

    /**
     * The downline of a member (itself excluded) in tree order (pre-order), at most `maxDepth` levels below it and
     * at most `limit` members. Raw rows (map with toMember / toPublicMember). { rows, truncated }
     */
    async findDownlineRows(userId, { maxDepth = 10, limit = 2000 } = {}) {
        const { rows } = await query(
            `WITH me AS (SELECT lft, rgt, depth FROM network_members WHERE user_id = $1)
             ${MEMBER_SELECT}, me
             WHERE m.lft > me.lft AND m.lft < me.rgt AND m.depth <= me.depth + $2
             ORDER BY m.lft
             LIMIT $3`,
            [String(userId), maxDepth, limit + 1]
        );
        return { rows: rows.slice(0, limit), truncated: rows.length > limit };
    }

    // { total, direct, levels, byLevel: [{ level, count }], byRole: [{ roleId, name, rank, count }] } of a downline
    async downlineStats(userId) {
        const params = [String(userId)];
        const [levels, roles] = await Promise.all([
            query(
                `WITH me AS (SELECT lft, rgt, depth FROM network_members WHERE user_id = $1)
                 SELECT m.depth - me.depth AS level, count(*) AS count
                 FROM network_members m, me
                 WHERE m.lft > me.lft AND m.lft < me.rgt
                 GROUP BY 1 ORDER BY 1`,
                params
            ),
            query(
                `WITH me AS (SELECT lft, rgt FROM network_members WHERE user_id = $1)
                 SELECT r.id, r.name, r.rank, r.color, count(*) AS count
                 FROM network_members m JOIN network_roles r ON r.id = m.role_id, me
                 WHERE m.lft > me.lft AND m.lft < me.rgt
                 GROUP BY r.id, r.name, r.rank, r.color ORDER BY r.rank`,
                params
            )
        ]);
        const byLevel = levels.rows.map((row) => ({ level: row.level, count: row.count }));
        return {
            total: byLevel.reduce((sum, row) => sum + row.count, 0),
            direct: byLevel.find((row) => row.level === 1)?.count || 0,
            levels: byLevel.length,
            byLevel,
            byRole: roles.rows.map((row) => ({ roleId: row.id, name: row.name, rank: row.rank, color: row.color, count: row.count }))
        };
    }

    // Flat member list for the admin, filtered (see buildMemberFilters) and sorted (MEMBER_SORTS key)
    async searchMembers(filters = {}, page = 1, limit = 20) {
        const params = [];
        const { anchorJoin, where, hasAnchor } = buildMemberFilters(filters, params);
        const orderBy = MEMBER_SORTS[filters.sort] || MEMBER_SORTS.name;
        const countParams = [...params];
        params.push(limit, offsetOf(page, limit));
        const [list, count] = await Promise.all([
            query(
                `SELECT ${listColumns(hasAnchor)} ${MEMBER_FROM} ${LIST_JOINS} ${anchorJoin}
                 WHERE ${where} ORDER BY ${orderBy} LIMIT $${params.length - 1} OFFSET $${params.length}`,
                params
            ),
            query(`SELECT count(*) AS total ${MEMBER_FROM} ${anchorJoin} WHERE ${where}`, countParams)
        ]);
        return paginated(list.rows.map(withListExtras), count.rows[0].total, page, limit);
    }

    // Every member matching the filters (at most `limit`), for CSV / PDF export: { rows, total }
    async exportMembers(filters = {}, limit = 5000) {
        const params = [];
        const { anchorJoin, where, hasAnchor } = buildMemberFilters(filters, params);
        const orderBy = MEMBER_SORTS[filters.sort] || MEMBER_SORTS.name;
        const countParams = [...params];
        params.push(limit);
        const [list, count] = await Promise.all([
            query(
                `SELECT ${listColumns(hasAnchor)} ${MEMBER_FROM} ${LIST_JOINS} ${anchorJoin}
                 WHERE ${where} ORDER BY ${orderBy} LIMIT $${params.length}`,
                params
            ),
            query(`SELECT count(*) AS total ${MEMBER_FROM} ${anchorJoin} WHERE ${where}`, countParams)
        ]);
        return { rows: list.rows.map(withListExtras), total: count.rows[0].total };
    }

    // { members, topLevel, maxDepth, byRole: [{ roleId, name, rank, count }] }
    async overview() {
        const [totals, roles] = await Promise.all([
            query(
                `SELECT count(*) AS members, count(*) FILTER (WHERE parent_user_id IS NULL) AS top_level,
                        COALESCE(max(depth), 0) AS max_depth
                 FROM network_members`
            ),
            query(
                `SELECT r.id, r.name, r.rank, r.color, count(m.user_id) AS count
                 FROM network_roles r LEFT JOIN network_members m ON m.role_id = r.id
                 GROUP BY r.id, r.name, r.rank, r.color ORDER BY r.rank, lower(r.name)`
            )
        ]);
        const row = totals.rows[0];
        return {
            members: row.members,
            topLevel: row.top_level,
            maxDepth: row.max_depth,
            byRole: roles.rows.map((r) => ({ roleId: r.id, name: r.name, rank: r.rank, color: r.color, count: r.count }))
        };
    }

    // Lowest rank number among a member's direct children (null when it has none)
    async findBestChildRank(userId, session) {
        const { rows } = await query(
            `SELECT min(r.rank) AS rank FROM network_members c JOIN network_roles r ON r.id = c.role_id WHERE c.parent_user_id = $1`,
            [String(userId)],
            session
        );
        return rows[0].rank;
    }

    // ── Members: tree edits (call lockTree first, in the same transaction) ──────────────────────────────

    /**
     * Adds a member as the LAST child of `parentId` (or as a new top-level member): the parent's rgt becomes the new
     * member's lft, and everything to the right moves 2 places.
     */
    async insertMember({ userId, roleId, parentId, createdBy }, session) {
        let position;
        let depth;
        if (parentId) {
            const parent = await findPosition(parentId, session);
            position = parent.rgt;
            depth = parent.depth + 1;
            await openGap(position, 2, session);
        } else {
            const { rows } = await query('SELECT COALESCE(max(rgt), 0) + 1 AS position FROM network_members', [], session);
            position = rows[0].position;
            depth = 0;
        }
        await query(
            `INSERT INTO network_members (user_id, role_id, parent_user_id, lft, rgt, depth, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [String(userId), String(roleId), parentId ? String(parentId) : null, position, position + 1, depth, createdBy ? String(createdBy) : null],
            session
        );
    }

    /**
     * Moves a member and its whole downline under `newParentId` (as its last child) or to the top level:
     * 1. the subtree is set aside (parked at (-rgt, -lft): negative, still lft < rgt), 2. the gap it left is
     * closed, 3. a gap is opened at the new place, 4. the subtree is put back there with its depths adjusted.
     * The caller checks that the new parent is not inside the subtree.
     */
    async moveSubtree(userId, newParentId, session) {
        const node = await findPosition(userId, session);
        const width = node.rgt - node.lft + 1;

        await query('UPDATE network_members SET lft = -rgt, rgt = -lft WHERE lft BETWEEN $1 AND $2', [node.lft, node.rgt], session);
        await closeGap(node.rgt, width, session);

        let position;
        let depth;
        if (newParentId) {
            const parent = await findPosition(newParentId, session);
            position = parent.rgt;
            depth = parent.depth + 1;
            await openGap(position, width, session);
        } else {
            const { rows } = await query('SELECT COALESCE(max(rgt), 0) + 1 AS position FROM network_members WHERE rgt > 0', [], session);
            position = rows[0].position;
            depth = 0;
        }

        await query(
            // Parked (-rgt, -lft) → (lft, rgt) + offset
            `UPDATE network_members SET lft = -rgt + $1, rgt = -lft + $1, depth = depth + $2 WHERE lft < 0`,
            [position - node.lft, depth - node.depth],
            session
        );
        await query('UPDATE network_members SET parent_user_id = $2 WHERE user_id = $1', [String(userId), newParentId ? String(newParentId) : null], session);
    }

    /**
     * Takes a member out of the network. Its direct children move up to its sponsor (or become top-level members),
     * keeping their own downlines: the subtree shifts one place left and one level up, then the 2-place gap closes.
     */
    async removeMember(userId, session) {
        const node = await findPosition(userId, session);
        await query('UPDATE network_members SET parent_user_id = $2 WHERE parent_user_id = $1', [String(userId), node.parent_user_id], session);
        await query('DELETE FROM network_members WHERE user_id = $1', [String(userId)], session);
        await query(
            'UPDATE network_members SET lft = lft - 1, rgt = rgt - 1, depth = depth - 1 WHERE lft > $1 AND lft < $2',
            [node.lft, node.rgt],
            session
        );
        await closeGap(node.rgt, 2, session);
    }

    // ── Members: other edits ──────────────────────────────────────────────────────────────────────────────

    async setRole(userId, roleId, session) {
        await query('UPDATE network_members SET role_id = $2 WHERE user_id = $1', [String(userId), String(roleId)], session);
    }

    // Replaces the member's tags with exactly `tagIds`
    async setTags(userId, tagIds, session) {
        await query('DELETE FROM network_member_tags WHERE user_id = $1 AND NOT (tag_id = ANY($2::text[]))', [String(userId), tagIds], session);
        if (tagIds.length > 0) {
            await query(
                `INSERT INTO network_member_tags (user_id, tag_id) SELECT $1, unnest($2::text[]) ON CONFLICT DO NOTHING`,
                [String(userId), tagIds],
                session
            );
        }
    }

    /**
     * Nested-set invariants, as a list of problems (empty = healthy): lft < rgt, every boundary unique and the
     * numbering contiguous (1..2n), each child strictly inside its parent, depth = parent depth + 1.
     */
    async checkIntegrity(session) {
        const { rows } = await query(
            `WITH bounds AS (SELECT lft AS v FROM network_members UNION ALL SELECT rgt FROM network_members),
                  numbered AS (SELECT v, row_number() OVER (ORDER BY v) AS n FROM bounds)
             SELECT 'boundaries are not exactly 1..2n' AS problem FROM numbered WHERE v <> n
             UNION ALL
             SELECT 'bad child ' || c.user_id FROM network_members c
             LEFT JOIN network_members p ON p.user_id = c.parent_user_id
             WHERE (c.parent_user_id IS NULL AND c.depth <> 0)
                OR (c.parent_user_id IS NOT NULL AND (p.user_id IS NULL OR c.lft <= p.lft OR c.rgt >= p.rgt OR c.depth <> p.depth + 1))
             UNION ALL
             SELECT 'parent is not the closest ancestor of ' || c.user_id FROM network_members c
             WHERE c.parent_user_id IS DISTINCT FROM (
                SELECT a.user_id FROM network_members a WHERE a.lft < c.lft AND a.rgt > c.rgt ORDER BY a.lft DESC LIMIT 1
             )
             LIMIT 20`,
            [],
            session
        );
        return [...new Set(rows.map((row) => row.problem))];
    }
}

module.exports = new NetworkRepository();
