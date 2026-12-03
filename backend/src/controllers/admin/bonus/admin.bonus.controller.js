const bonusService = require('../../../services/network/bonus.service');
const { publicMessage } = require('../../../utils/publicError');

const fail = (res, error) => res.status(error.statusCode || 500).json({ success: false, message: publicMessage(error) });

const pageOf = (query) => ({ page: parseInt(query.page) || 1, limit: Math.min(parseInt(query.limit) || 20, 100) });
const listResponse = (res, message, result) =>
    res.status(200).json({
        success: true,
        message,
        data: result.data,
        pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages }
    });

class AdminBonusController {
    async getRules(req, res) {
        try {
            return res.status(200).json({ success: true, message: 'Level bonus amounts retrieved', data: await bonusService.getRulesMatrix() });
        } catch (error) {
            return fail(res, error);
        }
    }

    async setRules(req, res) {
        try {
            const data = await bonusService.setProductRules(req.params.productId, req.body.amounts);
            return res.status(200).json({ success: true, message: 'Level bonus amounts saved', data });
        } catch (error) {
            return fail(res, error);
        }
    }

    async summary(req, res) {
        try {
            return res.status(200).json({ success: true, message: 'Level bonus summary', data: await bonusService.summary() });
        } catch (error) {
            return fail(res, error);
        }
    }

    async listEarners(req, res) {
        try {
            const { page, limit } = pageOf(req.query);
            const result = await bonusService.listEarners({ search: req.query.search || '', onlyUnpaid: req.query.onlyUnpaid === 'true' }, page, limit);
            return listResponse(res, 'Bonus earners retrieved', result);
        } catch (error) {
            return fail(res, error);
        }
    }

    async listEntries(req, res) {
        try {
            const { page, limit } = pageOf(req.query);
            const result = await bonusService.listEntries({ earnerId: req.query.earnerId || undefined, status: req.query.status || undefined }, page, limit);
            return listResponse(res, 'Bonus entries retrieved', result);
        } catch (error) {
            return fail(res, error);
        }
    }

    async payOut(req, res) {
        try {
            const data = await bonusService.payOut(req.params.userId, { note: req.body.note }, req.user.userId);
            return res.status(200).json({ success: true, message: 'Bonus marked as paid', data });
        } catch (error) {
            return fail(res, error);
        }
    }
}

module.exports = new AdminBonusController();
