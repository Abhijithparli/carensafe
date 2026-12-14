const cloudinary = require('../config/cloudinary');

class CloudinaryUtil {
    // An uploaded file as { url, publicId }. multer-storage-cloudinary v2 hands back Cloudinary's raw upload result
    // (secure_url / public_id), not file.path / file.filename like v4 does: read uploads through this.
    uploadedImage(file) {
        return {
            url: file.secure_url || file.path,
            publicId: file.public_id || file.filename
        };
    }

    // Best effort: a failed delete only leaves an orphan image, it never fails the request
    async deleteImage(publicId) {
        if (!publicId) return;
        try {
            await cloudinary.uploader.destroy(publicId);
        } catch (error) {
            console.error('[Cloudinary] Failed to delete image:', publicId, error.message);
        }
    }
}

module.exports = new CloudinaryUtil();
