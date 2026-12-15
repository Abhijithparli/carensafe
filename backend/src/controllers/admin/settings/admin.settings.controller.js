const adminSettingsService = require('../../../services/admin/settings/admin.settings.service');
const { publicMessage } = require('../../../utils/publicError');

const fail = (res, error) => {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
        success: false,
        message: publicMessage(error)
    });
};

class AdminSettingsController {
    async getShipping(req, res) {
        try {
            const data = await adminSettingsService.getShipping();
            return res.status(200).json({ success: true, message: 'Shipping settings retrieved successfully', data });
        } catch (error) {
            return fail(res, error);
        }
    }

    async updateShipping(req, res) {
        try {
            const { shippingFee, freeShippingMinQty, freeShippingMinAmount } = req.body;
            const { settings, changes } = await adminSettingsService.updateShipping({ shippingFee, freeShippingMinQty, freeShippingMinAmount });
            res.locals.audit = { targetLabel: 'Shipping', details: { changes } };
            return res.status(200).json({ success: true, message: 'Shipping settings saved', data: settings });
        } catch (error) {
            return fail(res, error);
        }
    }

    async getNetwork(req, res) {
        try {
            const data = await adminSettingsService.getNetwork();
            return res.status(200).json({ success: true, message: 'Network settings retrieved successfully', data });
        } catch (error) {
            return fail(res, error);
        }
    }

    async updateNetwork(req, res) {
        try {
            const { settings, changes } = await adminSettingsService.updateNetwork({ defaultSponsorId: req.body.defaultSponsorId || null });
            res.locals.audit = { targetLabel: 'Default sponsor', details: { changes } };
            const message = settings.defaultSponsor ? 'Default sponsor saved' : 'Default sponsor turned off';
            return res.status(200).json({ success: true, message, data: settings });
        } catch (error) {
            return fail(res, error);
        }
    }
}

module.exports = new AdminSettingsController();
