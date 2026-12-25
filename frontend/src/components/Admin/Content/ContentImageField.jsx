import { useContext, useId } from "react";
import { ImagePlus, Undo2 } from "lucide-react";
import { ADMIN_LABEL, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";
import { PicturePickerContext } from "./picturePicker";

// A picture of the website: shows it and opens the picture window of the editor
const ContentImageField = ({ label, value, original, onChange }) => {
  const id = useId();
  const choosePicture = useContext(PicturePickerContext);

  return (
    <div role="group" aria-labelledby={id}>
      <span id={id} className={`mb-1.5 block ${ADMIN_LABEL}`}>
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex h-20 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white text-slate-300">
          {value ? <img src={value} alt="" className="h-full w-full object-contain" /> : <ImagePlus size={26} aria-hidden="true" />}
        </div>
        <div className="flex min-w-0 flex-col items-start gap-2">
          <button type="button" onClick={() => choosePicture(value, onChange)} className={ADMIN_SECONDARY_BUTTON}>
            <ImagePlus size={16} aria-hidden="true" /> {value ? "Change picture" : "Choose picture"}
          </button>
          {original && value !== original && (
            <button type="button" onClick={() => onChange(original)} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-indigo-600 hover:underline">
              <Undo2 size={14} aria-hidden="true" /> Use the original
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentImageField;
