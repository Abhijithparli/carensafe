const storeService = require('../../../services/user/store/store.service');
const { publicMessage } = require('../../../utils/publicError');

class StoreController {
    // GET /api/user/store/shipping (public): the delivery fee and free-delivery rules, for the storefront's offer banner
    async getShippingOffer(req, res) {
        try {
            const data = await storeService.getShippingOffer();
            return res.status(200).json({ success: true, message: 'Shipping offer retrieved', data });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }

    // GET /api/user/store/content (public): { "<section key>": value } of the edited sections only
    async getContent(req, res) {
        try {
            const data = await storeService.getContent();
            return res.status(200).json({ success: true, message: 'Website content retrieved', data });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }
}

module.exports = new StoreController();
