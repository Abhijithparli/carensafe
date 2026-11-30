const networkService = require('../../../services/network/network.service');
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
}

module.exports = new NetworkController();
