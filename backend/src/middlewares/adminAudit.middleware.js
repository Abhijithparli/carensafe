const adminAuditService = require('../services/admin/audit/admin.audit.service');
const { ROUTES, FAILED_ACTIONS } = require('../config/audit');

/**
 * Admin audit log. Mounted once in front of every /api/admin router (app.js). When a response finishes, the route
 * Express matched is looked up in config/audit.js; listed routes are recorded (successful ones, plus the failures in
 * FAILED_ACTIONS such as wrong admin passwords). Nothing is awaited, so the log never slows or breaks a request.
 *
 * Controllers can add to the entry through res.locals:
 *   res.locals.audit = { targetId, targetLabel, details }   // details replace the default (the redacted request body)
 *   res.locals.auditActorId = userId                         // who acted, where adminAuthMiddleware doesn't run (login / logout)
 */
const adminAuditMiddleware = (req, res, next) => {
    res.on('finish', () => {
        if (!req.route) return;
        const key = `${req.method} ${req.baseUrl}${req.route.path}`;
        const succeeded = res.statusCode < 400;
        const meta = succeeded ? ROUTES[key] : FAILED_ACTIONS[key];
        if (!meta) return;

        const adminId = res.locals.auditActorId || req.user?.userId || null;
        if (meta.requiresActor && !adminId) return;

        const extra = res.locals.audit || {};
        const request = req.method === 'GET' ? req.query : req.body;
        const files = Array.isArray(req.files) ? req.files.length : req.file ? 1 : 0;
        const details = extra.details || {
            ...(request && Object.keys(request).length > 0 ? { request } : {}),
            ...(files ? { files } : {})
        };

        adminAuditService.record({
            adminId,
            action: meta.action,
            targetType: meta.target,
            targetId: extra.targetId || (meta.param ? req.params?.[meta.param] : null),
            targetLabel: extra.targetLabel || null,
            details,
            statusCode: res.statusCode,
            ip: req.ip,
            userAgent: req.get('user-agent')
        });
    });
    next();
};

module.exports = adminAuditMiddleware;
