// Shrinks product photos before preview / upload, in a Web Worker (see workers/imageResize.worker.js)

const MAX_EDGE = 1600; // px: plenty for product pages, a fraction of a phone photo's size
const THUMB_EDGE = 240; // px: preview tiles are 100px (2.4× for sharp screens)
const QUALITY = 0.85;

let worker = null;
let nextId = 0;
const pending = new Map();

const canUseWorker = () => typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && typeof createImageBitmap !== "undefined";

const getWorker = () => {
  if (!worker) {
    worker = new Worker(new URL("../workers/imageResize.worker.js", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => {
      const job = pending.get(data.id);
      if (!job) return;
      pending.delete(data.id);
      if (data.error) job.reject(new Error(data.error));
      else job.resolve(data);
    };
  }
  return worker;
};

const extensionFor = (type) => (type === "image/webp" ? "webp" : "jpg");

/**
 * file → { file: File to upload (≤ 1600px, WebP/JPEG), previewUrl: object URL of a small thumbnail }.
 * Without worker support it falls back to the original file (still uploadable if ≤ 5 MB) and previews it as is.
 * Call URL.revokeObjectURL(previewUrl) when the preview goes away.
 */
export const prepareProductImage = async (file) => {
  if (!canUseWorker()) return { file, previewUrl: URL.createObjectURL(file) };
  const id = ++nextId;
  const result = await new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ id, file, maxEdge: MAX_EDGE, thumbEdge: THUMB_EDGE, quality: QUALITY });
  });
  const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
  const upload = new File([result.upload], `${baseName}.${extensionFor(result.upload.type)}`, { type: result.upload.type });
  return { file: upload, previewUrl: URL.createObjectURL(result.thumb) };
};
