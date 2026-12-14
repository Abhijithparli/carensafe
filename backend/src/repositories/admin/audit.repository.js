const { query } = require('../../db');
const { containsPattern, paginated, offsetOf } = require('../../db/helpers');

const toEntry = (row) => ({
    _id: row.id,
    adminId: row.admin_id,
    adminName: row.admin_name,
    adminEmail: row.admin_email,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    targetLabel: row.target_label,
    details: row.details || {},
    statusCode: row.status_code,
    ip: row.ip,
    userAgent: row.user_agent,
    createdAt: row.created_at
});

/**
 * Admin audit log (admin_audit_log). Append-only: there is deliberately no update or delete here.
 */
class AuditRepository {
    async create(entry) {
        await query(
            `INSERT INTO admin_audit_log
                (admin_id, admin_name, admin_email, action, target_type, target_id, target_label, details, status_code, ip, user_agent)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
            [
                entry.adminId ? String(entry.adminId) : null,
                entry.adminName || null,
                entry.adminEmail || null,
                entry.action,
                entry.targetType || null,
                entry.targetId ? String(entry.targetId) : null,
                entry.targetLabel || null,
                JSON.stringify(entry.details || {}),
                entry.statusCode || null,
                entry.ip || null,
                entry.userAgent ? String(entry.userAgent).slice(0, 500) : null
            ]
        );
    }

    /**
     * Newest first. filters: search (admin name / email, target label / id, IP), action, adminId, targetType,
     * targetId, from / to (India-time days, inclusive).
     */
    async findPaginated(filters, page, limit) {
        const params = [];
        const add = (value) => {
            params.push(value);
            return `$${params.length}`;
        };
        const where = ['true'];
        const text = String(filters.search || '').trim();
        if (text) {
            const pattern = add(containsPattern(text));
            where.push(`(admin_name ILIKE ${pattern} OR admin_email ILIKE ${pattern} OR target_label ILIKE ${pattern}
                OR target_id ILIKE ${pattern} OR ip ILIKE ${pattern})`);
        }
        if (filters.action) where.push(`action = ${add(filters.action)}`);
        if (filters.adminId) where.push(`admin_id = ${add(String(filters.adminId))}`);
        if (filters.targetType) where.push(`target_type = ${add(filters.targetType)}`);
        if (filters.targetId) where.push(`target_id = ${add(String(filters.targetId))}`);
        if (filters.from) where.push(`created_at >= (${add(filters.from)}::date)::timestamp AT TIME ZONE 'Asia/Kolkata'`);
        if (filters.to) where.push(`created_at < (${add(filters.to)}::date + 1)::timestamp AT TIME ZONE 'Asia/Kolkata'`);

        const condition = where.join(' AND ');
        const [list, count] = await Promise.all([
            query(
                `SELECT * FROM admin_audit_log WHERE ${condition} ORDER BY created_at DESC, id DESC
                 LIMIT ${add(limit)} OFFSET ${add(offsetOf(page, limit))}`,
                params
            ),
            query(`SELECT count(*) AS total FROM admin_audit_log WHERE ${condition}`, params.slice(0, params.length - 2))
        ]);
        return paginated(list.rows.map(toEntry), Number(count.rows[0].total), page, limit);
    }

    // Admins who appear in the log (for the Admin filter), most active first
    async findAdmins() {
        const { rows } = await query(
            `SELECT admin_id, max(admin_name) AS admin_name, max(admin_email) AS admin_email, count(*) AS total
             FROM admin_audit_log WHERE admin_id IS NOT NULL GROUP BY admin_id ORDER BY total DESC LIMIT 100`
        );
        return rows.map((row) => ({ adminId: row.admin_id, adminName: row.admin_name, adminEmail: row.admin_email }));
    }
}

module.exports = new AuditRepository();
