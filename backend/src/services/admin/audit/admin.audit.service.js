const auditRepository = require('../../../repositories/admin/audit.repository');
const userRepository = require('../../../repositories/user/user.repository');
const { ACTIONS, SECRET_FIELD, MAX_DETAILS_LENGTH } = require('../../../config/audit');

const REDACTED = '[hidden]';

// A copy of a request body without secrets (password, token, OTP, confirmation...) at any depth
const redact = (value, depth = 0) => {
    if (depth > 5) return '[…]';
    if (Array.isArray(value)) return value.slice(0, 50).map((item) => redact(item, depth + 1));
    if (value && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value).map(([key, item]) => [key, SECRET_FIELD.test(key) ? REDACTED : redact(item, depth + 1)])
        );
    }
    if (typeof value === 'string' && value.length > 500) return `${value.slice(0, 500)}…`;
    return value;
};

// Details as stored: redacted, and cut to MAX_DETAILS_LENGTH characters of JSON
const toStoredDetails = (details) => {
    const clean = redact(details || {});
    const json = JSON.stringify(clean);
    if (json.length <= MAX_DETAILS_LENGTH) return clean;
    return { truncated: true, preview: json.slice(0, MAX_DETAILS_LENGTH) };
};

const fullName = (user) => [user?.firstName, user?.lastName].filter(Boolean).join(' ') || null;

class AdminAuditService {
    /**
     * Writes one entry (adminAudit.middleware). entry: { adminId?, action, targetType, targetId, targetLabel, details,
     * statusCode, ip, userAgent }. The admin's name and email are looked up and copied in. Never throws: a failed write
     * is logged and the admin's request is unaffected.
     */
    async record(entry) {
        try {
            const admin = entry.adminId ? await userRepository.findById(entry.adminId) : null;
            await auditRepository.create({
                ...entry,
                adminName: fullName(admin),
                adminEmail: admin?.email || entry.adminEmail || null,
                details: toStoredDetails(entry.details)
            });
        } catch (error) {
            console.error('[Audit] Failed to record', entry.action, error.message);
        }
    }

    async list(filters, page, limit) {
        const result = await auditRepository.findPaginated(filters, page, limit);
        return { ...result, data: result.data.map((entry) => ({ ...entry, actionLabel: ACTIONS[entry.action] || entry.action })) };
    }

    // Filter options: every action key with its label, and the admins who appear in the log
    async getFilterOptions() {
        const admins = await auditRepository.findAdmins();
        return {
            actions: Object.entries(ACTIONS).map(([action, label]) => ({ action, label })),
            admins
        };
    }

    // The latest "view as customer" sessions for one account (shown before starting a new one)
    async recentImpersonations(userId, limit = 5) {
        const result = await auditRepository.findPaginated({ action: 'user.impersonate', targetType: 'user', targetId: userId }, 1, limit);
        return result.data;
    }
}

module.exports = new AdminAuditService();
