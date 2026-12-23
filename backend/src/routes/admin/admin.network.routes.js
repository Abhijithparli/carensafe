const express = require('express');
const router = express.Router();
const adminNetworkController = require('../../controllers/admin/network/admin.network.controller');
const adminAuthMiddleware = require('../../middlewares/adminAuth.middleware');
const {
    validateIdParams,
    validateRole,
    validateRoleUpdate,
    validateTag,
    validateTagUpdate,
    validateCreateMember,
    validateChangeRole,
    validateSetTags,
    validateMove,
    validatePlaceCustomer,
    validateMembersQuery,
    validateMembersExportQuery,
    validateTreeQuery,
    validatePayoutAccount
} = require('../../middlewares/network.validation');

// Every route here needs an admin login
router.use(adminAuthMiddleware);

router.get('/overview', (req, res) => adminNetworkController.overview(req, res));

router.get('/roles', (req, res) => adminNetworkController.listRoles(req, res));
router.post('/roles', validateRole, (req, res) => adminNetworkController.createRole(req, res));
router.patch('/roles/:id', validateIdParams, validateRoleUpdate, (req, res) => adminNetworkController.updateRole(req, res));
router.delete('/roles/:id', validateIdParams, (req, res) => adminNetworkController.deleteRole(req, res));

router.get('/tags', (req, res) => adminNetworkController.listTags(req, res));
router.post('/tags', validateTag, (req, res) => adminNetworkController.createTag(req, res));
router.patch('/tags/:id', validateIdParams, validateTagUpdate, (req, res) => adminNetworkController.updateTag(req, res));
router.delete('/tags/:id', validateIdParams, (req, res) => adminNetworkController.deleteTag(req, res));

// Lazy tree: direct children of ?parentId (top-level members without it)
router.get('/tree', validateTreeQuery, (req, res) => adminNetworkController.getChildren(req, res));

router.get('/members', validateMembersQuery, (req, res) => adminNetworkController.searchMembers(req, res));
// Every member matching the list filters (CSV / PDF export); before /members/:userId
router.get('/members/export', validateMembersExportQuery, (req, res) => adminNetworkController.exportMembers(req, res));
router.post('/members', validateCreateMember, (req, res) => adminNetworkController.createMember(req, res));
router.get('/members/:userId', validateIdParams, (req, res) => adminNetworkController.getMember(req, res));
router.patch('/members/:userId/role', validateIdParams, validateChangeRole, (req, res) => adminNetworkController.changeRole(req, res));
router.patch('/members/:userId/tags', validateIdParams, validateSetTags, (req, res) => adminNetworkController.setTags(req, res));
router.patch('/members/:userId/parent', validateIdParams, validateMove, (req, res) => adminNetworkController.moveMember(req, res));
// A customer outside the network (User Management › Assign sponsor), placed with the referral role
router.post('/customers/:userId/place', validateIdParams, validatePlaceCustomer, (req, res) => adminNetworkController.placeCustomer(req, res));
router.delete('/members/:userId', validateIdParams, (req, res) => adminNetworkController.removeMember(req, res));

// Bank details for level-bonus payouts (admins only; reveal = the full account number, audit-logged)
router.get('/members/:userId/payout-account', validateIdParams, (req, res) => adminNetworkController.getPayoutAccount(req, res));
router.put('/members/:userId/payout-account', validateIdParams, validatePayoutAccount, (req, res) =>
    adminNetworkController.savePayoutAccount(req, res)
);
router.delete('/members/:userId/payout-account', validateIdParams, (req, res) => adminNetworkController.deletePayoutAccount(req, res));
router.post('/members/:userId/payout-account/reveal', validateIdParams, (req, res) =>
    adminNetworkController.revealPayoutAccount(req, res)
);

module.exports = router;
