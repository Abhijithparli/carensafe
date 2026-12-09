/**
 * Shrinks a picked photo off the main thread (decoding a 12-megapixel photo on the page freezes it for ~1 s):
 *   upload: long edge ≤ maxEdge, WebP (JPEG where WebP encoding isn't supported)
 *   thumb:  long edge ≤ thumbEdge, for the preview tile
 * Message in: { id, file, maxEdge, thumbEdge, quality }  →  out: { id, upload: Blob, thumb: Blob, width, height } | { id, error }
 */
const fit = (width, height, maxEdge) => {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
};

const encode = async (bitmap, size, quality) => {
  const canvas = new OffscreenCanvas(size.width, size.height);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, size.width, size.height);
  const webp = await canvas.convertToBlob({ type: "image/webp", quality });
  // Browsers that can't encode WebP hand back a PNG: use JPEG instead
  return webp.type === "image/webp" ? webp : canvas.convertToBlob({ type: "image/jpeg", quality });
};

self.onmessage = async ({ data }) => {
  const { id, file, maxEdge, thumbEdge, quality } = data;
  try {
    // Respects the photo's EXIF orientation, decodes off the main thread
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const target = fit(bitmap.width, bitmap.height, maxEdge);
    const [upload, thumb] = await Promise.all([encode(bitmap, target, quality), encode(bitmap, fit(bitmap.width, bitmap.height, thumbEdge), 0.8)]);
    bitmap.close();
    self.postMessage({ id, upload, thumb, width: target.width, height: target.height });
  } catch (error) {
    self.postMessage({ id, error: error?.message || "Couldn't read this image" });
  }
};
