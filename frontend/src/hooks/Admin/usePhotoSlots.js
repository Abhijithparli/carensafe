import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { prepareProductImage } from "../../utils/imageResize";

export const MAX_PHOTOS = 3;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // the API's per-image limit

let nextKey = 0;
const revoke = (photo) => photo.previewUrl && URL.revokeObjectURL(photo.previewUrl);

/**
 * New photos of a product form, by slot (one per variant, "shared", ...). Each is resized in a worker first:
 * { key, status: 'processing' | 'ready' | 'error', file?, previewUrl?, error? }. Previews are freed on unmount.
 */
export const usePhotoSlots = () => {
  const [photos, setPhotos] = useState({});
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  useEffect(() => () => Object.values(latest.current).flat().forEach(revoke), []);

  const update = useCallback((slot, change) => setPhotos((all) => ({ ...all, [slot]: change(all[slot] || []) })), []);

  const add = useCallback(
    (slot, files, max = MAX_PHOTOS) => {
      if (files.length === 0) return;
      if ((latest.current[slot] || []).length + files.length > max) {
        toast.error(max > 0 ? `You can add up to ${MAX_PHOTOS} photos here.` : `There are already ${MAX_PHOTOS} photos. Remove one first.`);
        return;
      }
      const added = files.map((source) => ({ key: `photo${nextKey++}`, source }));
      update(slot, (list) => [...list, ...added.map(({ key }) => ({ key, status: "processing" }))]);
      const settle = (key, change) => update(slot, (list) => list.map((photo) => (photo.key === key ? { ...photo, ...change } : photo)));

      added.forEach(async ({ key, source }) => {
        try {
          const { file, previewUrl } = await prepareProductImage(source);
          const isGone = !(latest.current[slot] || []).some((photo) => photo.key === key);
          if (isGone || file.size > MAX_UPLOAD_BYTES) URL.revokeObjectURL(previewUrl);
          if (isGone) return;
          settle(key, file.size > MAX_UPLOAD_BYTES ? { status: "error", error: "Over 5 MB" } : { status: "ready", file, previewUrl });
        } catch {
          settle(key, { status: "error", error: "Can't read image" });
        }
      });
    },
    [update]
  );

  const remove = useCallback(
    (slot, key) => {
      (latest.current[slot] || []).filter((photo) => photo.key === key).forEach(revoke);
      update(slot, (list) => list.filter((photo) => photo.key !== key));
    },
    [update]
  );

  const clear = useCallback(
    (slot) => {
      (latest.current[slot] || []).forEach(revoke);
      update(slot, () => []);
    },
    [update]
  );

  const readyFiles = (slot) => (photos[slot] || []).filter((photo) => photo.status === "ready").map((photo) => photo.file);
  const isProcessing = Object.values(photos).flat().some((photo) => photo.status === "processing");

  return { photos, add, remove, clear, readyFiles, isProcessing };
};
