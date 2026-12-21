const express = require('express');
const router = express.Router();
const storeController = require('../../../controllers/user/store/store.controller');

// Public: the storefront's delivery offer (Admin › Settings › Shipping)
router.get('/shipping', (req, res) => storeController.getShippingOffer(req, res));

module.exports = router;
