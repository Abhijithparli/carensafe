const express = require('express');
const router = express.Router();
const adminAuditController = require('../../controllers/admin/audit/admin.audit.controller');
const adminAuthMiddleware = require('../../middlewares/adminAuth.middleware');
const { validateListAuditQuery } = require('../../middlewares/admin.audit.validation');

// Read-only: the audit log can be viewed, never edited or deleted through the API
router.use(adminAuthMiddleware);

router.get('/', validateListAuditQuery, (req, res) => adminAuditController.list(req, res));
router.get('/options', (req, res) => adminAuditController.options(req, res));

module.exports = router;
