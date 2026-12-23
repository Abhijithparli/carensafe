const Joi = require('joi');

const TAG_COLORS = ['slate', 'indigo', 'emerald', 'amber', 'rose', 'sky', 'violet', 'pink'];

const objectId = (label) =>
    Joi.string().hex().length(24).messages({
        'string.hex': `Invalid ${label} id.`,
        'string.length': `Invalid ${label} id.`,
        'string.base': `Invalid ${label} id.`
    });

// Same rule as signup (auth.validation.js)
const passwordRule = Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/)
    .required()
    .messages({
        'string.min': 'Password must be at least 8 characters.',
        'string.pattern.base': 'Password needs an uppercase letter, a lowercase letter, a number and a special character (!@#$%^&*).',
        'any.required': 'A password is required.'
    });

const roleSchema = Joi.object({
    name: Joi.string().trim().min(2).max(50).required().messages({ 'any.required': 'A role name is required.' }),
    rank: Joi.number().integer().min(1).max(100).required().messages({
        'number.base': 'Rank must be a whole number from 1 (top) to 100.',
        'number.min': 'Rank must be a whole number from 1 (top) to 100.',
        'number.max': 'Rank must be a whole number from 1 (top) to 100.',
        'any.required': 'A rank is required.'
    }),
    description: Joi.string().trim().max(300).allow(''),
    color: Joi.string().valid(...TAG_COLORS).messages({ 'any.only': 'Unknown role colour.' })
});

// isReferralRole: the role referred customers get (only on update; one role at a time)
const roleUpdateSchema = roleSchema
    .fork(['name', 'rank'], (schema) => schema.optional())
    .keys({ isReferralRole: Joi.boolean().strict() })
    .min(1);

const tagSchema = Joi.object({
    name: Joi.string().trim().min(1).max(40).required().messages({ 'any.required': 'A tag name is required.' }),
    color: Joi.string().valid(...TAG_COLORS).messages({ 'any.only': 'Unknown tag color.' })
});

const tagUpdateSchema = tagSchema.fork(['name'], (schema) => schema.optional()).min(1);

const tagIdsRule = Joi.array().items(objectId('tag')).max(20).unique().messages({ 'array.max': 'At most 20 tags per member.' });

const createMemberSchema = Joi.object({
    firstName: Joi.string().trim().min(1).max(60).required().messages({ 'any.required': 'First name is required.' }),
    lastName: Joi.string().trim().max(60).allow(''),
    email: Joi.string().trim().email().max(254).required().messages({ 'string.email': 'Enter a valid email address.' }),
    phone: Joi.string().trim().pattern(/^[6-9]\d{9}$/).allow('').messages({ 'string.pattern.base': 'Enter a valid 10-digit Indian mobile number.' }),
    password: passwordRule,
    roleId: objectId('role').required().messages({ 'any.required': 'Choose a role.' }),
    parentId: objectId('sponsor').allow(null, ''),
    tagIds: tagIdsRule
});

const changeRoleSchema = Joi.object({ roleId: objectId('role').required() });
const setTagsSchema = Joi.object({ tagIds: tagIdsRule.required() });
const moveSchema = Joi.object({ parentId: objectId('sponsor').allow(null, '').required() });
// Assigning a customer outside the network to a sponsor (always a member: no top level)
const placeCustomerSchema = Joi.object({ sponsorId: objectId('sponsor').required() });

const MEMBER_SORT_KEYS = ['name', 'joined_desc', 'joined_asc', 'team_desc', 'tree'];
// A real calendar day as YYYY-MM-DD (2026-02-30 is refused here, not by the database)
const isRealDay = (value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};
const isoDay = (label) => Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/)
    .custom((value, helpers) => (isRealDay(value) ? value : helpers.error('string.pattern.base')))
    .allow('')
    .messages({ 'string.pattern.base': `${label} must be a date (YYYY-MM-DD).` });

// Member list / export filters (export takes the same ones, minus paging)
const memberFilterFields = {
    search: Joi.string().trim().max(100).allow(''),
    roleId: objectId('role').allow(''),
    tagId: objectId('tag').allow(''),
    status: Joi.string().valid('active', 'blocked').allow(''),
    accountType: Joi.string().valid('network', 'customer').allow(''),
    joinedFrom: isoDay('Joined from'),
    joinedTo: isoDay('Joined to'),
    downlineOf: objectId('member').allow(''),
    levels: Joi.number().integer().min(1).max(20).allow(''),
    sort: Joi.string().valid(...MEMBER_SORT_KEYS).allow('')
};
const withDateOrder = (schema) => schema.custom((value, helpers) => {
    if (value.joinedFrom && value.joinedTo && value.joinedFrom > value.joinedTo) {
        return helpers.message('"Joined from" must be on or before "Joined to".');
    }
    if (value.levels && !value.downlineOf) return helpers.message('Pick a member to filter their downline by levels.');
    return value;
});

const membersQuerySchema = withDateOrder(Joi.object({
    page: Joi.number().integer().min(1).max(10000),
    limit: Joi.number().integer().min(1).max(100),
    ...memberFilterFields
}));
const membersExportQuerySchema = withDateOrder(Joi.object(memberFilterFields));

const treeQuerySchema = Joi.object({ parentId: objectId('member').allow('') });

// Profile › Dashboard (network accounts): a fixed window
const memberDashboardQuerySchema = Joi.object({
    period: Joi.string().valid('7d', '30d', '90d', '12m').messages({ 'any.only': 'Period must be 7d, 30d, 90d or 12m.' })
});

// A member's own referral code: letters and digits (spaces / hyphens are dropped by the service), case-insensitive
const referralCodeSchema = Joi.object({
    code: Joi.string().trim().max(30).pattern(/^[A-Za-z0-9\s-]+$/).required().messages({
        'string.pattern.base': 'Use 4 to 20 letters and numbers.',
        'string.max': 'Use 4 to 20 letters and numbers.',
        'string.empty': 'Enter a code.',
        'any.required': 'Enter a code.'
    })
});

// A member's bank details (admins only). Spaces in the account number are ignored; it's entered twice.
const ACCOUNT_NUMBER_MESSAGE = 'Account numbers are 9 to 18 digits.';
const payoutAccountSchema = Joi.object({
    accountHolderName: Joi.string().trim().min(2).max(100).pattern(/^[A-Za-z][A-Za-z .'&-]*$/).required().messages({
        'string.empty': "Enter the account holder's name.",
        'string.min': "Enter the account holder's name.",
        'string.max': 'The name can be up to 100 characters.',
        'string.pattern.base': 'Use the name as the bank has it (letters, spaces, . \' & -).',
        'any.required': "Enter the account holder's name."
    }),
    accountNumber: Joi.string().replace(/\s/g, '').pattern(/^\d{9,18}$/).required().messages({
        'string.empty': 'Enter the account number.',
        'string.pattern.base': ACCOUNT_NUMBER_MESSAGE,
        'any.required': 'Enter the account number.'
    }),
    confirmAccountNumber: Joi.string().replace(/\s/g, '').valid(Joi.ref('accountNumber')).required().messages({
        'any.only': "The account numbers don't match.",
        'string.empty': 'Enter the account number again.',
        'any.required': 'Enter the account number again.'
    }),
    ifsc: Joi.string().trim().uppercase().pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/).required().messages({
        'string.empty': 'Enter the IFSC.',
        'string.pattern.base': 'An IFSC is 11 characters, like SBIN0001234.',
        'any.required': 'Enter the IFSC.'
    }),
    bankName: Joi.string().trim().max(100).allow('').messages({ 'string.max': 'The bank name can be up to 100 characters.' }),
    branch: Joi.string().trim().max(100).allow('').messages({ 'string.max': 'The branch can be up to 100 characters.' })
});

const idParamsSchema = Joi.object({
    id: objectId('record'),
    userId: objectId('member')
}).unknown(false);

// The validated (trimmed / converted) body replaces req.body, so services get numbers as numbers. req.query and
// req.params are read-only in Express 5: controllers convert those themselves.
const validate = (schema, source) => (req, res, next) => {
    const { error, value } = schema.validate(req[source] || {}, { abortEarly: true, convert: true });
    if (error) return res.status(400).json({ success: false, message: error.details[0].message });
    if (source === 'body') req.body = value;
    next();
};

module.exports = {
    TAG_COLORS,
    validateIdParams: validate(idParamsSchema, 'params'),
    validateRole: validate(roleSchema, 'body'),
    validateRoleUpdate: validate(roleUpdateSchema, 'body'),
    validateTag: validate(tagSchema, 'body'),
    validateTagUpdate: validate(tagUpdateSchema, 'body'),
    validateCreateMember: validate(createMemberSchema, 'body'),
    validateChangeRole: validate(changeRoleSchema, 'body'),
    validateSetTags: validate(setTagsSchema, 'body'),
    validateMove: validate(moveSchema, 'body'),
    validatePlaceCustomer: validate(placeCustomerSchema, 'body'),
    validateMembersQuery: validate(membersQuerySchema, 'query'),
    validateMembersExportQuery: validate(membersExportQuerySchema, 'query'),
    validateTreeQuery: validate(treeQuerySchema, 'query'),
    validateMemberDashboardQuery: validate(memberDashboardQuerySchema, 'query'),
    validatePayoutAccount: validate(payoutAccountSchema, 'body'),
    validateReferralCode: validate(referralCodeSchema, 'body')
};
