const networkService = require('../../../services/network/network.service');
const referralService = require('../../../services/network/referral.service');
const bonusService = require('../../../services/network/bonus.service');
const { memberDashboardService } = require('../../../services/network/memberDashboard.service');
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

    // PUT /api/user/network/referral-code { code }: the member chooses their own referral code (unique)
    async setReferralCode(req, res) {
        try {
            const data = await referralService.setCustomCode(req.user.userId, req.body.code);
            return res.status(200).json({ success: true, message: 'Referral code updated', data });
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

    // GET /api/user/network/dashboard?period=7d|30d|90d|12m: the member dashboard (network accounts only)
    async getMyDashboard(req, res) {
        try {
            const data = await memberDashboardService.getDashboard(req.user, req.query.period || '30d');
            return res.status(200).json({ success: true, message: 'Dashboard retrieved', data });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }

    // GET /api/user/network/members/:userId/dashboard?period=: a downline member's dashboard (network accounts only)
    async getMemberDashboard(req, res) {
        try {
            const data = await memberDashboardService.getDownlineDashboard(req.user, req.params.userId, req.query.period || '30d');
            return res.status(200).json({ success: true, message: 'Dashboard retrieved', data });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }
}

module.exports = new NetworkController();
