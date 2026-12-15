const Joi = require('joi');
const { objectId, validateWith } = require('./order.validation');

// null / empty turns a free-shipping rule off
const updateShippingSchema = Joi.object({
    shippingFee: Joi.number().min(0).max(10000).precision(2).required().messages({
        'number.base': 'Shipping fee must be a number.',
        'number.min': "Shipping fee can't be negative.",
        'number.max': 'Shipping fee can be at most ₹10,000.',
        'any.required': 'Shipping fee is required.'
    }),
    freeShippingMinQty: Joi.number().integer().min(1).max(1000).allow(null).messages({
        'number.base': 'Minimum quantity must be a whole number.',
        'number.integer': 'Minimum quantity must be a whole number.',
        'number.min': 'Minimum quantity must be at least 1.',
        'number.max': 'Minimum quantity can be at most 1,000.'
    }),
    freeShippingMinAmount: Joi.number().min(1).max(1000000).precision(2).allow(null).messages({
        'number.base': 'Minimum order value must be a number.',
        'number.min': 'Minimum order value must be at least ₹1.',
        'number.max': 'Minimum order value can be at most ₹10,00,000.'
    })
});

const updateProductShippingSchema = Joi.object({
    chargesShipping: Joi.boolean().strict().required().messages({
        'boolean.base': 'chargesShipping must be true or false.',
        'any.required': 'chargesShipping is required.'
    })
});

// null / empty turns the default sponsor off
const updateNetworkSchema = Joi.object({
    defaultSponsorId: objectId('sponsor').allow(null, '').required()
});

module.exports = {
    validateUpdateNetwork: validateWith(updateNetworkSchema),
    validateUpdateShipping: validateWith(updateShippingSchema),
    validateUpdateProductShipping: validateWith(updateProductShippingSchema)
};
