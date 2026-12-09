const multer = require('multer');
const { publicMessage } = require('../utils/publicError');

// Unexpected errors are logged by publicMessage and answered generically (no internals leak to the client)
const globalErrorHandler = (err, req, res, next) => {
    // Cloudinary rejected an upload (bad keys, disabled account, network): the client gets a clear, safe message
    if (err && (err.http_code || Array.isArray(err.storageErrors))) {
        console.error('[Upload] Cloudinary error:', err.http_code || '', err.message);
        return res.status(502).json({
            success: false,
            message: "Couldn't upload the images to Cloudinary. Check the Cloudinary keys in backend/.env, then try again.",
        });
    }

    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            success: false,
            message: `Upload Error: ${err.message}`,
        });
    } else if (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: publicMessage(err),
        });
    }
    next();
};

module.exports = {
    globalErrorHandler
};
