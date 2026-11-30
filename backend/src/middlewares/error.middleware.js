const multer = require('multer');
const { publicMessage } = require('../utils/publicError');

// Unexpected errors are logged by publicMessage and answered generically (no internals leak to the client)
const globalErrorHandler = (err, req, res, next) => {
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
