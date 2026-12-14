const adminUserService = require('../../../services/admin/user/admin.user.service');
const { publicMessage } = require('../../../utils/publicError');

const fail = (res, error) => {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
        success: false,
        message: publicMessage(error)
    });
};

// res.locals.audit is read by adminAudit.middleware once the response is sent (see config/audit.js)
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
            return fail(res, error);
        }
    }

    async blockUser(req, res) {
        try {
            const updatedUser = await adminUserService.blockUser(req.params.userId);
            res.locals.audit = { targetLabel: updatedUser?.email };
            return res.status(200).json({
                success: true,
                message: 'User blocked successfully',
                data: updatedUser
            });
        } catch (error) {
            return fail(res, error);
        }
    }

    async unblockUser(req, res) {
        try {
            const updatedUser = await adminUserService.unblockUser(req.params.userId);
            res.locals.audit = { targetLabel: updatedUser?.email };
            return res.status(200).json({
                success: true,
                message: 'User unblocked successfully',
                data: updatedUser
            });
        } catch (error) {
            return fail(res, error);
        }
    }

    // PATCH /:userId: first / last name, phone, email
    async updateUser(req, res) {
        try {
            const { firstName, lastName, phone, email } = req.body;
            const { user, changes } = await adminUserService.updateUserDetails(req.params.userId, { firstName, lastName, phone, email });
            // Old → new for every changed field (an email change shows the old address too)
            res.locals.audit = { targetLabel: changes.email ? `${changes.email.from} → ${changes.email.to}` : user?.email, details: { changes } };
            return res.status(200).json({
                success: true,
                message: Object.keys(changes).length > 0 ? 'User details updated' : 'Nothing changed',
                data: user
            });
        } catch (error) {
            return fail(res, error);
        }
    }

    // PUT /:userId/password: new password, every session of the user ends
    async setPassword(req, res) {
        try {
            const user = await adminUserService.setUserPassword(req.params.userId, req.body.password);
            res.locals.audit = { targetLabel: user.email, details: { loggedOutEverywhere: true } };
            return res.status(200).json({
                success: true,
                message: 'Password updated. The user has been logged out on all devices.'
            });
        } catch (error) {
            return fail(res, error);
        }
    }

    // POST /:userId/impersonate: view-only "view as customer" session (see adminUserService.startImpersonation)
    async startImpersonation(req, res) {
        try {
            const data = await adminUserService.startImpersonation(req.user.userId, req.params.userId);
            res.locals.audit = { targetLabel: data.user.email, details: { expiresAt: data.expiresAt } };
            return res.status(201).json({
                success: true,
                message: 'View-only session started',
                data
            });
        } catch (error) {
            return fail(res, error);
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
            return fail(res, error);
        }
    }
}

module.exports = new AdminUserController();
