const referralService = require('../../../services/network/referral.service');
const { publicMessage } = require('../../../utils/publicError');

class ReferralController {
    // GET /api/user/referrals/:code (public): { code, referrerFirstName } for the /r/:code page and the signup form
    async lookup(req, res) {
        try {
            const data = await referralService.lookup(req.params.code);
            return res.status(200).json({ success: true, message: 'Referral code is valid', data });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }
}

module.exports = new ReferralController();
