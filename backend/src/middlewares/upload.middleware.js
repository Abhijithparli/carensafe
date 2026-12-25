const multer = require('multer');
const CloudinaryStorage = require('multer-storage-cloudinary');
require('../config/cloudinary');
const cloudinary = require('cloudinary');
const env = require('../config/envValidation');

// Without Cloudinary keys every upload fails at Cloudinary ("cloud_name is disabled"); say so up front instead
const isConfigured = () => Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
const UPLOADS_NOT_CONFIGURED = "Image uploads aren't set up yet: add the Cloudinary keys (CLOUDINARY_*) to backend/.env and restart the API.";

// Wraps a multer middleware so it answers 503 when uploads can't work, before reading the files
const guarded = (middleware) => (req, res, next) => {
    if (!isConfigured()) return res.status(503).json({ success: false, message: UPLOADS_NOT_CONFIGURED });
    return middleware(req, res, next);
};
const withGuard = (instance) => ({
    single: (...args) => guarded(instance.single(...args)),
    array: (...args) => guarded(instance.array(...args)),
    fields: (...args) => guarded(instance.fields(...args)),
    any: (...args) => guarded(instance.any(...args)),
    none: (...args) => instance.none(...args)
});

const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
const LIMITS = {
    fileSize: 5 * 1024 * 1024, // 5MB limit per image
};
// Files per request (each one is uploaded to Cloudinary): product forms allow 3 images per variant, so 30 covers
// 10 variants. Beyond that multer answers 400 before anything more is uploaded.
const PRODUCT_LIMITS = { ...LIMITS, files: 30 };
const AVATAR_LIMITS = { ...LIMITS, files: 1 };

const storage = CloudinaryStorage({
    cloudinary: cloudinary,
    folder: 'carensafe/products',
    allowedFormats: ALLOWED_FORMATS,
});

const upload = multer({
    storage: storage,
    limits: PRODUCT_LIMITS
});

// Profile photos: own folder, cropped to a 400×400 square around the face
const avatarStorage = CloudinaryStorage({
    cloudinary: cloudinary,
    folder: 'carensafe/avatars',
    allowedFormats: ALLOWED_FORMATS,
    transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
});

const avatarUpload = multer({
    storage: avatarStorage,
    limits: AVATAR_LIMITS
});

// Website pictures (Admin › Website content), one per request
const siteStorage = CloudinaryStorage({
    cloudinary: cloudinary,
    folder: 'carensafe/site',
    allowedFormats: ALLOWED_FORMATS,
});

const siteUpload = multer({
    storage: siteStorage,
    limits: AVATAR_LIMITS
});

module.exports = withGuard(upload);
module.exports.siteUpload = withGuard(siteUpload);
module.exports.avatarUpload = withGuard(avatarUpload);
module.exports.isUploadConfigured = isConfigured;
