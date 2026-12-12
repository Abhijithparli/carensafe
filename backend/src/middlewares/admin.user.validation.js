const Joi = require('joi');
const { objectId, validateWith } = require('./order.validation');

const userParamsSchema = Joi.object({ userId: objectId('user').required() });

module.exports = {
    validateUserParams: validateWith(userParamsSchema, 'params')
};
