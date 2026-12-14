const Joi = require('joi');
const { objectId, validateWith } = require('./order.validation');
const { PHONE_PATTERN } = require('./profile.validation');
const { passwordRule } = require('./auth.validation');

const userParamsSchema = Joi.object({ userId: objectId('user').required() });

// Same rules as the customer's own profile form, plus the email (admins change it directly, without an OTP)
const updateUserSchema = Joi.object({
    firstName: Joi.string().trim().min(1).max(50).messages({
        'string.empty': 'First name is required.',
        'string.max': 'First name can be at most 50 characters.'
    }),
    lastName: Joi.string().trim().max(50).allow('').messages({
        'string.max': 'Last name can be at most 50 characters.'
    }),
    phone: Joi.string().trim().pattern(PHONE_PATTERN).allow('').messages({
        'string.pattern.base': 'Enter a valid 10-digit Indian mobile number.'
    }),
    email: Joi.string().trim().email().max(254).messages({
        'string.email': 'Please provide a valid email.',
        'string.empty': 'Email is required.'
    })
})
    .min(1)
    .messages({ 'object.min': 'Nothing to update.' });

// Signup's password rule (min 8, upper, lower, digit, special character)
const setPasswordSchema = Joi.object({ password: passwordRule });

module.exports = {
    validateUserParams: validateWith(userParamsSchema, 'params'),
    validateUpdateUser: validateWith(updateUserSchema),
    validateSetPassword: validateWith(setPasswordSchema)
};
