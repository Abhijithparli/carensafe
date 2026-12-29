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

// Manual adjustment: always a positive amount plus a direction, and a reason (the member sees it)
const adjustmentSchema = Joi.object({
    userId: objectId('member').required(),
    direction: Joi.string().valid('add', 'deduct').required().messages({ 'any.only': 'Choose whether to add or deduct.' }),
    amount: Joi.number()
        .min(0.01)
        .max(100000)
        .custom((value, helpers) => (hasAtMostTwoDecimals(value) ? value : helpers.error('number.precision')))
        .required()
        .messages({
            'any.required': 'Enter an amount.',
            'number.base': 'Enter an amount in rupees.',
            'number.min': 'The amount must be more than ₹0.',
            'number.max': 'An adjustment can be at most ₹1,00,000.',
            'number.precision': 'The amount can have at most 2 decimals.'
        }),
    note: Joi.string().trim().min(3).max(200).required().messages({
        'any.required': 'Give a reason for this adjustment.',
        'string.empty': 'Give a reason for this adjustment.',
        'string.min': 'The reason must be at least 3 characters.',
        'string.max': 'The reason can be at most 200 characters.'
    }),
    orderId: objectId('order'),
    requestId: Joi.string()
        .pattern(/^[A-Za-z0-9-]{8,64}$/)
        .required()
        .messages({ 'string.pattern.base': 'Invalid request id.', 'any.required': 'A request id is required.' })
});

const payoutSchema = Joi.object({ note: Joi.string().trim().max(200).allow('') });

// A real calendar day as YYYY-MM-DD (2026-02-30 is refused here, not by the database)
const isRealDay = (value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
const isoDay = (label) =>
    Joi.string()
        .pattern(/^\d{4}-\d{2}-\d{2}$/)
        .custom((value, helpers) => (isRealDay(value) ? value : helpers.error('string.pattern.base')))
        .allow('')
        .messages({ 'string.pattern.base': `${label} must be a date (YYYY-MM-DD).` });
const dateFields = {
    from: isoDay('From'),
    to: isoDay('To'),
    dateField: Joi.string().valid('earned', 'paid').allow('')
};
const withDateOrder = (schema) =>
    schema.custom((value, helpers) => {
        if (value.from && value.to && value.from > value.to) return helpers.message('"From" must be on or before "To".');
        if ((value.levels || value.withAnchor === 'true') && !value.downlineOf) return helpers.message('Pick a member to filter by their downline.');
        return value;
    });

// Ledger of one member / the unallocated amounts (the members modal)
const listSchema = withDateOrder(
    Joi.object({
        page: Joi.number().integer().min(1).max(10000),
        limit: Joi.number().integer().min(1).max(100),
        earnerId: objectId('member').allow(''),
        status: Joi.string().valid('credited', 'paid', 'unallocated').allow(''),
        ...dateFields
    })
);

// Earners list / exports: role, hierarchy (downline of a member), login status and dates
const earnerFilterFields = {
    search: Joi.string().trim().max(100).allow(''),
    roleId: objectId('role').allow(''),
    accountStatus: Joi.string().valid('active', 'blocked').allow(''),
    downlineOf: objectId('member').allow(''),
    levels: Joi.number().integer().min(1).max(20).allow(''),
    withAnchor: Joi.string().valid('true', 'false').allow(''),
    onlyUnpaid: Joi.string().valid('true', 'false').allow(''),
    sort: Joi.string().valid('unpaid', 'earned', 'recent', 'name').allow(''),
    ...dateFields
};
const earnersSchema = withDateOrder(
    Joi.object({ page: Joi.number().integer().min(1).max(10000), limit: Joi.number().integer().min(1).max(100), ...earnerFilterFields })
);
const earnersExportSchema = withDateOrder(Joi.object(earnerFilterFields));
const entriesExportSchema = withDateOrder(Joi.object({ ...earnerFilterFields, bonusStatus: Joi.string().valid('credited', 'paid').allow('') }));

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
    validateAdjustment: validate(adjustmentSchema, 'body'),
    validateBonusList: validate(listSchema, 'query'),
    validateEarnersList: validate(earnersSchema, 'query'),
    validateEarnersExport: validate(earnersExportSchema, 'query'),
    validateEntriesExport: validate(entriesExportSchema, 'query'),
    validateBonusParams: validate(paramsSchema, 'params')
};
