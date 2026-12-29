const bonusService = require('../../../services/network/bonus.service');
const { publicMessage } = require('../../../utils/publicError');

const fail = (res, error) => res.status(error.statusCode || 500).json({ success: false, message: publicMessage(error) });

const pageOf = (query) => ({ page: parseInt(query.page) || 1, limit: Math.min(parseInt(query.limit) || 20, 100) });
const listResponse = (res, message, result) =>
    res.status(200).json({
        success: true,
        message,
        data: result.data,
        pagination: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages },
        ...(result.totals && { totals: result.totals })
    });

// Query strings are already validated (bonus.validation.js); this only converts them
const dateFilters = (q) => ({ from: q.from || undefined, to: q.to || undefined, dateField: q.dateField || undefined });
const earnerFilters = (q) => ({
    search: q.search || '',
    roleId: q.roleId || undefined,
    accountStatus: q.accountStatus || undefined,
    downlineOf: q.downlineOf || undefined,
    levels: q.downlineOf && q.levels ? parseInt(q.levels, 10) : undefined,
    withAnchor: Boolean(q.downlineOf) && q.withAnchor === 'true',
    onlyUnpaid: q.onlyUnpaid === 'true',
    sort: q.sort || undefined,
    ...dateFilters(q)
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
            const result = await bonusService.listEarners(earnerFilters(req.query), page, limit);
            return listResponse(res, 'Bonus earners retrieved', result);
        } catch (error) {
            return fail(res, error);
        }
    }

    async listEntries(req, res) {
        try {
            const { page, limit } = pageOf(req.query);
            const result = await bonusService.listEntries(
                { earnerId: req.query.earnerId || undefined, status: req.query.status || undefined, ...dateFilters(req.query) },
                page,
                limit
            );
            return listResponse(res, 'Bonus entries retrieved', result);
        } catch (error) {
            return fail(res, error);
        }
    }

    async exportEarners(req, res) {
        try {
            return res.status(200).json({ success: true, message: 'Bonus earners exported', data: await bonusService.exportEarners(earnerFilters(req.query)) });
        } catch (error) {
            return fail(res, error);
        }
    }

    async exportEntries(req, res) {
        try {
            const filters = { ...earnerFilters(req.query), bonusStatus: req.query.bonusStatus || undefined };
            return res.status(200).json({ success: true, message: 'Bonus entries exported', data: await bonusService.exportEntries(filters) });
        } catch (error) {
            return fail(res, error);
        }
    }

    // GET /api/admin/orders/:id/bonus: the buyer's upline and the order's level bonus
    async getOrderBonus(req, res) {
        try {
            return res.status(200).json({ success: true, message: 'Order bonus retrieved', data: await bonusService.getOrderBonus(req.params.id) });
        } catch (error) {
            return fail(res, error);
        }
    }

    // POST /api/admin/orders/:id/bonus/calculate: pays lines that never got a bonus; changes nothing otherwise
    async calculateOrderBonus(req, res) {
        try {
            const { orderNumber, ...data } = await bonusService.calculateForOrder(req.params.id);
            const { calculatedLines, paidPaise, unallocatedPaise } = data;
            res.locals.audit = { targetLabel: orderNumber, details: { calculatedLines, paidPaise, unallocatedPaise } };
            const message = calculatedLines > 0 ? 'Level bonus calculated' : 'Nothing to calculate for this order';
            return res.status(200).json({ success: true, message, data });
        } catch (error) {
            return fail(res, error);
        }
    }

    async adjust(req, res) {
        try {
            const data = await bonusService.adjust(req.body, req.user.userId);
            res.locals.audit = { targetId: req.body.userId };
            return res.status(200).json({ success: true, message: 'Adjustment recorded', data });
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
