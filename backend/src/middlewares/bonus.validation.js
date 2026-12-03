const Joi = require('joi');

const objectId = (label) =>
    Joi.string().hex().length(24).messages({ 'string.hex': `Invalid ${label} id.`, 'string.length': `Invalid ${label} id.` });

// At most 2 decimals, with a float tolerance (19.99 * 100 is 1998.9999…). Joi's precision() would silently round.
const hasAtMostTwoDecimals = (value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;

// Amount per unit in rupees: 0 (no bonus) up to ₹1,00,000, at most 2 decimals
const rupeesRule = Joi.number().min(0).max(100000).custom((value, helpers) => (hasAtMostTwoDecimals(value) ? value : helpers.error('number.precision'))).messages({
    'number.base': 'Amounts must be numbers in rupees.',
    'number.min': 'Amounts can’t be negative.',
    'number.max': 'Amounts can be at most ₹1,00,000 per unit.',
    'number.precision': 'Amounts can have at most 2 decimals.'
});

const rulesSchema = Joi.object({
    amounts: Joi.array()
        .items(Joi.object({ roleId: objectId('role').required(), amount: rupeesRule.required() }))
        .max(100)
        .unique('roleId')
        .required()
});

const payoutSchema = Joi.object({ note: Joi.string().trim().max(200).allow('') });

const listSchema = Joi.object({
    page: Joi.number().integer().min(1).max(10000),
    limit: Joi.number().integer().min(1).max(100),
    search: Joi.string().trim().max(100).allow(''),
    onlyUnpaid: Joi.string().valid('true', 'false').allow(''),
    earnerId: objectId('member').allow(''),
    status: Joi.string().valid('credited', 'paid', 'unallocated').allow('')
});

const paramsSchema = Joi.object({ productId: objectId('product'), userId: objectId('member') });

// Validated bodies replace req.body (numbers stay numbers); query / params are read-only in Express 5
const validate = (schema, source) => (req, res, next) => {
    const { error, value } = schema.validate(req[source] || {}, { abortEarly: true, convert: true });
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });
    if (source === 'body') req.body = value;
    next();
};

module.exports = {
    validateBonusRules: validate(rulesSchema, 'body'),
    validatePayout: validate(payoutSchema, 'body'),
    validateBonusList: validate(listSchema, 'query'),
    validateBonusParams: validate(paramsSchema, 'params')
};
