import { AlertCircle, ImagePlus, Loader2, X } from "lucide-react";
import { MAX_PHOTOS } from "../../../hooks/Admin/usePhotoSlots";

const TILE = "relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border bg-white";

const RemoveButton = ({ onClick, label }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow-sm hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
  >
    <X size={14} strokeWidth={2.5} aria-hidden="true" />
  </button>
);

/** Photo tiles + "Add photos". saved: images already on the server [{ url }]; photos: new ones from usePhotoSlots. */
const PhotoPicker = ({ label, photos = [], saved = [], onAdd, onRemove, onRemoveSaved }) => {
  const count = photos.length + saved.length;
  return (
    <div className="flex flex-wrap gap-3" role="group" aria-label={label}>
      {saved.map((image, index) => (
        <div key={image._id || image.publicId || index} className={`${TILE} border-slate-200`}>
          <img src={image.url || undefined} alt={`${label} ${index + 1}`} className="h-full w-full object-cover" />
          <RemoveButton onClick={() => onRemoveSaved(index)} label={`Remove photo ${index + 1}`} />
        </div>
      ))}
      {photos.map((photo, index) => (
        <div key={photo.key} className={`${TILE} ${photo.status === "error" ? "border-rose-300" : "border-slate-200"}`}>
          {photo.status === "ready" && <img src={photo.previewUrl} alt={`${label} ${saved.length + index + 1}`} decoding="async" className="h-full w-full object-cover" />}
          {photo.status === "processing" && (
            <span role="status" className="flex h-full items-center justify-center text-slate-400">
              <Loader2 size={20} aria-hidden="true" className="animate-spin" />
              <span className="sr-only">Preparing photo</span>
            </span>
          )}
          {photo.status === "error" && (
            <span className="flex h-full flex-col items-center justify-center gap-1 p-1 text-center text-[11px] font-medium text-rose-600">
              <AlertCircle size={16} aria-hidden="true" /> {photo.error}
            </span>
          )}
          <RemoveButton onClick={() => onRemove(photo.key)} label={`Remove photo ${saved.length + index + 1}`} />
        </div>
      ))}
      {count < MAX_PHOTOS && (
        <label className="flex h-24 w-24 flex-shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500 hover:border-indigo-400 hover:bg-indigo-50/50 hover:text-indigo-600 focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-colors">
          <ImagePlus size={20} aria-hidden="true" />
          <span className="text-[12px] font-semibold">Add photo</span>
          <span className="text-[11px] text-slate-400">
            {count} of {MAX_PHOTOS}
          </span>
          <input
            type="file"
            multiple
            accept="image/png, image/jpeg, image/webp"
            className="sr-only"
            onChange={(e) => {
              onAdd(Array.from(e.target.files || []), MAX_PHOTOS - saved.length);
              e.target.value = ""; // the same photo can be picked again after removing it
            }}
          />
        </label>
      )}
    </div>
  );
};

export default PhotoPicker;
