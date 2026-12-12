const adminUserService = require('../../../services/admin/user/admin.user.service');
const { publicMessage } = require('../../../utils/publicError');

class AdminUserController {
    async getAllUsers(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';

            const users = await adminUserService.getAllUsers(page, limit, search);
            return res.status(200).json({
                success: true,
                message: 'Users retrieved successfully',
                data: users.data,
                pagination: {
                    total: users.total,
                    page: users.page,
                    limit: users.limit,
                    totalPages: users.totalPages
                }
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async blockUser(req, res) {
        try {
            const { userId } = req.params;
            const updatedUser = await adminUserService.blockUser(userId);

            return res.status(200).json({
                success: true,
                message: 'User blocked successfully',
                data: updatedUser
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    async unblockUser(req, res) {
        try {
            const { userId } = req.params;
            const updatedUser = await adminUserService.unblockUser(userId);

            return res.status(200).json({
                success: true,
                message: 'User unblocked successfully',
                data: updatedUser
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    // POST /:userId/impersonate: view-only "view as customer" session (see adminUserService.startImpersonation)
    async startImpersonation(req, res) {
        try {
            const data = await adminUserService.startImpersonation(req.user.userId, req.params.userId, {
                ip: req.ip,
                userAgent: req.get('user-agent')
            });
            return res.status(201).json({
                success: true,
                message: 'View-only session started',
                data
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }

    // GET /:userId/impersonations: the latest "view as customer" sessions for this account (audit log)
    async getImpersonations(req, res) {
        try {
            const data = await adminUserService.getImpersonations(req.params.userId);
            return res.status(200).json({
                success: true,
                message: 'View history retrieved successfully',
                data
            });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({
                success: false,
                message: publicMessage(error)
            });
        }
    }
}

module.exports = new AdminUserController();
