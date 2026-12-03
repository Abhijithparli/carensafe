const express = require('express');
const router = express.Router();
const adminBonusController = require('../../controllers/admin/bonus/admin.bonus.controller');
const adminAuthMiddleware = require('../../middlewares/adminAuth.middleware');
const { validateBonusRules, validatePayout, validateBonusList, validateBonusParams } = require('../../middlewares/bonus.validation');

// Level bonus administration (every route needs an admin login)
router.use(adminAuthMiddleware);

router.get('/rules', (req, res) => adminBonusController.getRules(req, res));
router.put('/rules/:productId', validateBonusParams, validateBonusRules, (req, res) => adminBonusController.setRules(req, res));
router.get('/summary', (req, res) => adminBonusController.summary(req, res));
router.get('/earners', validateBonusList, (req, res) => adminBonusController.listEarners(req, res));
router.get('/entries', validateBonusList, (req, res) => adminBonusController.listEntries(req, res));
// "Mark as paid": settles the member's whole unpaid bonus
router.post('/earners/:userId/payout', validateBonusParams, validatePayout, (req, res) => adminBonusController.payOut(req, res));

module.exports = router;
