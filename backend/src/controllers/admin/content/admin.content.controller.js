const adminContentService = require('../../../services/admin/content/admin.content.service');
const cloudinaryUtil = require('../../../utils/cloudinary');
const { publicMessage } = require('../../../utils/publicError');

const fail = (res, error) =>
    res.status(error.statusCode || 500).json({ success: false, message: publicMessage(error) });

class AdminContentController {
    async list(req, res) {
        try {
            const data = await adminContentService.list();
            return res.status(200).json({ success: true, message: 'Website content retrieved successfully', data });
        } catch (error) {
            return fail(res, error);
        }
    }

    async save(req, res) {
        try {
            const data = await adminContentService.save(req.params.key, req.body.value);
            res.locals.audit = { targetLabel: req.params.key };
            return res.status(200).json({ success: true, message: 'Changes published', data });
        } catch (error) {
            return fail(res, error);
        }
    }

    async reset(req, res) {
        try {
            await adminContentService.reset(req.params.key);
            res.locals.audit = { targetLabel: req.params.key };
            return res.status(200).json({ success: true, message: 'Original content restored' });
        } catch (error) {
            return fail(res, error);
        }
    }

    // Uploads one picture and returns its address; the section is saved separately
    async uploadImage(req, res) {
        try {
            if (!req.file) return res.status(400).json({ success: false, message: 'Choose a picture to upload' });
            const { url } = cloudinaryUtil.uploadedImage(req.file);
            res.locals.audit = { targetLabel: 'Picture', details: { url } };
            return res.status(201).json({ success: true, message: 'Picture uploaded', data: { url } });
        } catch (error) {
            return fail(res, error);
        }
    }
}

module.exports = new AdminContentController();
