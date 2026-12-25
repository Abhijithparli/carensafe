// The same rules as the server's
export const PICTURE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;
export const isPictureAllowed = (file) => PICTURE_TYPES.includes(file.type) && file.size <= MAX_BYTES;
