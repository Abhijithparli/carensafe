const Joi = require('joi');
const { objectId, page, limit, validateWith } = require('./order.validation');
const { ACTIONS } = require('../config/audit');

const TARGET_TYPES = ['admin', 'user', 'product', 'order', 'role', 'tag', 'member', 'report', 'system'];

const isoDate = (label) =>
    Joi.date().iso().allow('').messages({ 'date.base': `${label} must be a date.`, 'date.format': `${label} must be a date (YYYY-MM-DD).` });

const listAuditQuerySchema = Joi.object({
    page,
    limit: limit(100),
    search: Joi.string().trim().max(100).allow('').messages({ 'string.max': 'Search can be at most 100 characters.' }),
    action: Joi.string().valid(...Object.keys(ACTIONS)).allow('').messages({ 'any.only': 'Unknown action.' }),
    adminId: objectId('admin').allow(''),
    targetType: Joi.string().valid(...TARGET_TYPES).allow('').messages({ 'any.only': 'Unknown target type.' }),
    targetId: Joi.string().trim().max(64).allow(''),
    from: isoDate('From'),
    to: isoDate('To')
});

module.exports = {
    validateListAuditQuery: validateWith(listAuditQuerySchema, 'query')
};
