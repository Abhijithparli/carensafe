const express = require('express');
const router = express.Router();
const adminUserController = require('../../controllers/admin/user/admin.user.controller');
const adminAuthMiddleware = require('../../middlewares/adminAuth.middleware');
const { validateUserParams } = require('../../middlewares/admin.user.validation');

// Every route here needs an admin login (checked before any upload or validation runs)
router.use(adminAuthMiddleware);

router.get('/', (req, res) => adminUserController.getAllUsers(req, res));
router.patch('/:userId/block', (req, res) => adminUserController.blockUser(req, res));
router.patch('/:userId/unblock', (req, res) => adminUserController.unblockUser(req, res));
// "View as customer" (view-only session + its audit log)
router.post('/:userId/impersonate', validateUserParams, (req, res) => adminUserController.startImpersonation(req, res));
router.get('/:userId/impersonations', validateUserParams, (req, res) => adminUserController.getImpersonations(req, res));

module.exports = router;
