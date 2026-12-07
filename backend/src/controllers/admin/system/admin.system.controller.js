const adminSystemService = require('../../../services/admin/system/admin.system.service');
const { publicMessage } = require('../../../utils/publicError');

class AdminSystemController {
    async getResetStatus(req, res) {
        try {
            const data = await adminSystemService.getResetStatus();
            return res.status(200).json({ success: true, message: 'Test reset status retrieved', data });
        } catch (error) {
            return res.status(error.statusCode || 500).json({ success: false, message: publicMessage(error) });
        }
    }

    async reset(req, res) {
        try {
            const data = await adminSystemService.reset({ confirmation: req.body.confirmation }, req.user.userId);
            return res.status(200).json({ success: true, message: 'Every non-admin account and its data was deleted', data });
        } catch (error) {
            return res.status(error.statusCode || 500).json({ success: false, message: publicMessage(error) });
        }
    }
}

module.exports = new AdminSystemController();
