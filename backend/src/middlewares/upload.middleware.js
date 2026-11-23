const multer = require('multer');
const CloudinaryStorage = require('multer-storage-cloudinary');
require('../config/cloudinary');
const cloudinary = require('cloudinary');

const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
const LIMITS = {
    fileSize: 5 * 1024 * 1024, // 5MB limit per image
};

const storage = CloudinaryStorage({
    cloudinary: cloudinary,
    folder: 'carensafe/products',
    allowedFormats: ALLOWED_FORMATS,
});

const upload = multer({
    storage: storage,
    limits: LIMITS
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
    limits: LIMITS
});

module.exports = upload;
module.exports.avatarUpload = avatarUpload;
