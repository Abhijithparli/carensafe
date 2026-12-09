const networkService = require('../../../services/network/network.service');
const bonusService = require('../../../services/network/bonus.service');
const { publicMessage } = require('../../../utils/publicError');

class NetworkController {
    // GET /api/user/network: the logged-in member's own network (read-only)
    async getMyNetwork(req, res) {
        try {
            const data = await networkService.getMyNetwork(req.user.userId);
            return res.status(200).json({ success: true, message: 'Network retrieved', data });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }

    // GET /api/user/network/earnings: the member's level bonus (totals, bonuses, payouts)
    async getMyEarnings(req, res) {
        try {
            const page = Math.max(1, parseInt(req.query.page) || 1);
            const data = await bonusService.getMyEarnings(req.user.userId, { page, limit: 20 });
            return res.status(200).json({ success: true, message: 'Earnings retrieved', data });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }
}

module.exports = new NetworkController();
