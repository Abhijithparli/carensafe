const adminAuditService = require('../../../services/admin/audit/admin.audit.service');
const { publicMessage } = require('../../../utils/publicError');

const fail = (res, error) => {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
        success: false,
        message: publicMessage(error)
    });
};

class AdminAuditController {
    // GET /: newest first, filtered (see auditRepository.findPaginated)
    async list(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 25;
            const { search, action, adminId, targetType, targetId, from, to } = req.query;
            const result = await adminAuditService.list({ search, action, adminId, targetType, targetId, from, to }, page, limit);
            return res.status(200).json({
                success: true,
                message: 'Audit log retrieved successfully',
                data: result.data,
                pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages }
            });
        } catch (error) {
            return fail(res, error);
        }
    }

    // GET /options: actions + admins for the filters
    async options(req, res) {
        try {
            const data = await adminAuditService.getFilterOptions();
            return res.status(200).json({ success: true, message: 'Audit filters retrieved successfully', data });
        } catch (error) {
            return fail(res, error);
        }
    }
}

module.exports = new AdminAuditController();
