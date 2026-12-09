const express = require('express');
const Joi = require('joi');
const router = express.Router();
const adminSystemController = require('../../controllers/admin/system/admin.system.controller');
const adminAuthMiddleware = require('../../middlewares/adminAuth.middleware');

const resetSchema = Joi.object({ confirmation: Joi.string().max(20).required() });
const validateReset = (req, res, next) => {
    const { error } = resetSchema.validate(req.body || {});
    if (error) return res.status(400).json({ success: false, message: 'Type RESET to confirm the reset.' });
    next();
};

// Every route here needs an admin login
router.use(adminAuthMiddleware);

// Test reset (only when ALLOW_TEST_RESET=true): what it would delete, and doing it
router.get('/reset', (req, res) => adminSystemController.getResetStatus(req, res));
router.post('/reset', validateReset, (req, res) => adminSystemController.reset(req, res));

module.exports = router;
