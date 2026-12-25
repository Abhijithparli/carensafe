const express = require('express');
const router = express.Router();
const adminProductController = require('../../controllers/admin/product/admin.product.controller');
const upload = require('../../middlewares/upload.middleware');
const adminAuthMiddleware = require('../../middlewares/adminAuth.middleware');
const { validateUpdateProductShipping } = require('../../middlewares/admin.settings.validation');

// GET all products
// Every route here needs an admin login (checked before any upload or validation runs)
router.use(adminAuthMiddleware);

router.get('/', (req, res) => adminProductController.getAllProducts(req, res));

// GET one product (edit page)
router.get('/:id', (req, res) => adminProductController.getProduct(req, res));

// POST create product (with dynamic variant images)
router.post('/', upload.any(), (req, res) => adminProductController.createProduct(req, res));

// PATCH update product status
router.patch('/:id/status', (req, res) => adminProductController.updateProductStatus(req, res));

// PATCH turn the shipping fee on / off for a product (Admin › Settings holds the fee itself)
router.patch('/:id/shipping', validateUpdateProductShipping, (req, res) => adminProductController.updateProductShipping(req, res));

// POST add a combination to a product sold in option combinations
router.post('/:id/variants', upload.any(), (req, res) => adminProductController.addVariant(req, res));

// PUT update variant
router.put('/:id/variants/:variantId', upload.any(), (req, res) => adminProductController.updateVariant(req, res));

module.exports = router;
