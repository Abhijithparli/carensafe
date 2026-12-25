const express = require('express');
const router = express.Router();
const storeController = require('../../../controllers/user/store/store.controller');

// Public: the storefront's delivery offer (Admin › Settings › Shipping)
router.get('/shipping', (req, res) => storeController.getShippingOffer(req, res));
// Public: website sections edited in Admin › Website content
router.get('/content', (req, res) => storeController.getContent(req, res));

module.exports = router;
