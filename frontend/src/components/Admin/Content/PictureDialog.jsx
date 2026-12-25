import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { ImagePlus, Loader2, X } from "lucide-react";
import { SITE_PICTURES } from "../../../content/pictures";
import { useUploadContentImage } from "../../../hooks/Admin/ContentHooks";
import { ERROR_TEXT, getErrorMessage } from "../../../utils/errorMessage";
import { ADMIN_PRIMARY_BUTTON } from "../Orders/adminOrderStyles";
import { PICTURE_TYPES, isPictureAllowed } from "./pictureRules";

/** Choose a picture: upload one, or take one the website already has. `uploaded` = addresses of uploads in use. */
const PictureDialog = ({ current, uploaded, onChoose, onClose }) => {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const upload = useUploadContentImage();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const handleFile = (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (!isPictureAllowed(file)) {
      toast.error(ERROR_TEXT.UPLOAD);
      return;
    }
    upload.mutate(file, {
      onSuccess: (response) => onChoose(response.data.url),
      onError: (error) => toast.error(getErrorMessage(error, ERROR_TEXT.UPLOAD)),
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="picture-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[85dvh] w-[calc(100vw-2rem)] max-w-3xl overflow-hidden rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-slate-900/50"
    >
      <div className="flex max-h-[85dvh] flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <h2 id="picture-dialog-title" className="text-[17px] font-bold text-slate-900">
            Choose a picture
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">
          <input ref={inputRef} type="file" accept={PICTURE_TYPES.join(",")} onChange={handleFile} className="hidden" tabIndex={-1} aria-label="Picture file" />
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={upload.isPending} onClick={() => inputRef.current.click()} className={ADMIN_PRIMARY_BUTTON}>
              {upload.isPending ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <ImagePlus size={16} aria-hidden="true" />}
              {upload.isPending ? "Uploading…" : "Upload from this device"}
            </button>
            <span className="text-[13px] text-slate-500">JPG, PNG or WEBP, up to 5 MB</span>
          </div>
          <h3 className="mb-3 mt-6 text-[13px] font-semibold text-slate-600">Or use one from the website</h3>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {[...uploaded, ...SITE_PICTURES].map((address) => (
              <li key={address}>
                <button
                  type="button"
                  aria-label={`Use ${address.split("/").pop()}`}
                  aria-pressed={address === current}
                  onClick={() => onChoose(address)}
                  className={`block aspect-square w-full overflow-hidden rounded-xl border-2 bg-slate-50 p-1 transition-colors hover:border-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    address === current ? "border-indigo-600" : "border-slate-200"
                  }`}
                >
                  <img src={address} alt="" loading="lazy" className="h-full w-full object-contain" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </dialog>
  );
};

export default PictureDialog;
