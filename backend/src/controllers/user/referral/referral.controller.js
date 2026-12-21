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

    // GET /api/user/referrals/me/status: { canApply, referred, referrerFirstName } for the checkout's referral box
    async myStatus(req, res) {
        try {
            const data = await referralService.getMyReferralStatus(req.user.userId);
            return res.status(200).json({ success: true, message: 'Referral status', data });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }

    // POST /api/user/referrals/apply { code }: a signed-in customer adds the code they were given (once)
    async apply(req, res) {
        try {
            const data = await referralService.applyToExistingAccount(req.user.userId, req.body?.code);
            return res.status(200).json({ success: true, message: 'Referral code added', data });
        } catch (error) {
            const statusCode = error.statusCode || 500;
            return res.status(statusCode).json({ success: false, message: publicMessage(error) });
        }
    }
}

module.exports = new ReferralController();
