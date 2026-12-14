const express = require('express');
const router = express.Router();
const adminSettingsController = require('../../controllers/admin/settings/admin.settings.controller');
const adminAuthMiddleware = require('../../middlewares/adminAuth.middleware');
const { validateUpdateShipping } = require('../../middlewares/admin.settings.validation');

router.use(adminAuthMiddleware);

router.get('/shipping', (req, res) => adminSettingsController.getShipping(req, res));
router.put('/shipping', validateUpdateShipping, (req, res) => adminSettingsController.updateShipping(req, res));

module.exports = router;
