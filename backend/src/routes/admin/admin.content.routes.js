const express = require('express');
const router = express.Router();
const adminContentController = require('../../controllers/admin/content/admin.content.controller');
const adminAuthMiddleware = require('../../middlewares/adminAuth.middleware');
const { siteUpload } = require('../../middlewares/upload.middleware');
const { validateContentKey, validateContentValue } = require('../../middlewares/admin.content.validation');

router.use(adminAuthMiddleware);

router.get('/', (req, res) => adminContentController.list(req, res));
router.post('/image', siteUpload.single('image'), (req, res) => adminContentController.uploadImage(req, res));
router.put('/:key', validateContentKey, validateContentValue, (req, res) => adminContentController.save(req, res));
router.delete('/:key', validateContentKey, (req, res) => adminContentController.reset(req, res));

module.exports = router;
