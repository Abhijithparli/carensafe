import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import toast from "react-hot-toast";
import PhotoPicker from "./PhotoPicker";
import { VariantFields } from "./VariantEditor";
import { Field, FieldError } from "../adminUi";
import { ADMIN_INPUT, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";
import { useAddVariant } from "../../../hooks/Admin/AdminHooks";
import { usePhotoSlots } from "../../../hooks/Admin/usePhotoSlots";
import { getErrorMessage } from "../../../utils/errorMessage";
import { combinationKey, variantErrors, withoutErrors } from "../../../utils/variantOptions";

const SLOT = "new";

/** Adds one combination to an option product: a choice per option (existing or new), its price and photos. */
const AddCombinationForm = ({ product, onClose }) => {
  const [choices, setChoices] = useState(() => product.options.map(() => ""));
  const [form, setForm] = useState({ price: "", mrp: "", stock: "", sku: "", contents: "" });
  const [copyFrom, setCopyFrom] = useState(product.variants[0]?._id || "");
  const [errors, setErrors] = useState({});
  const { photos, add, remove, readyFiles, isProcessing } = usePhotoSlots();
  const { mutate, isPending } = useAddVariant();
  const hasOwnPhotos = (photos[SLOT] || []).length > 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = variantErrors(form);
    const wanted = combinationKey(choices.map((choice) => choice.trim().toLowerCase()));
    if (choices.some((choice) => !choice.trim())) found.choices = "Choose or type a value for every option";
    else if (product.variants.some((variant) => combinationKey(variant.optionValues.map((value) => value.toLowerCase())) === wanted)) {
      found.choices = "This combination already exists. Edit it in the list instead.";
    }
    if (!copyFrom && readyFiles(SLOT).length === 0) found.photos = "Add at least one photo.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const data = new FormData();
    data.append("variant", JSON.stringify({ ...form, optionValues: choices, copyImagesFrom: copyFrom }));
    readyFiles(SLOT).forEach((file) => data.append("images", file));
    mutate(
      { id: product._id, formData: data },
      {
        onSuccess: () => {
          toast.success("Combination added");
          onClose();
        },
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't add the combination")),
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="border-b border-slate-200 bg-slate-50/70 p-5 sm:p-6">
      <h3 className="mb-5 text-[15px] font-bold text-slate-900">New combination</h3>
      <div className="mb-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {product.options.map((group, index) => (
          <Field key={group.name} label={group.name} required hint="Pick one, or type a new one">
            <input
              list={`choices-${index}`}
              value={choices[index]}
              maxLength={60}
              aria-invalid={Boolean(errors.choices)}
              onChange={(e) => {
                setChoices(choices.map((choice, i) => (i === index ? e.target.value : choice)));
                setErrors(withoutErrors(errors, { choices: true }));
              }}
              className={ADMIN_INPUT}
            />
            <datalist id={`choices-${index}`}>
              {group.values.map((value) => (
                <option key={value} value={value} />
              ))}
            </datalist>
          </Field>
        ))}
      </div>
      {errors.choices && (
        <div className="-mt-2 mb-5">
          <FieldError>{errors.choices}</FieldError>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <VariantFields
          form={form}
          errors={errors}
          onChange={(next) => {
            setForm({ ...form, ...next });
            setErrors(withoutErrors(errors, next));
          }}
        />
      </div>
      <div className="mt-5 flex flex-col gap-3">
        <Field label="Photos" className="max-w-md">
          <select value={copyFrom} disabled={hasOwnPhotos} onChange={(e) => setCopyFrom(e.target.value)} className={ADMIN_INPUT}>
            {product.variants.map((variant) => (
              <option key={variant._id} value={variant._id}>
                Same as {variant.optionValues.join(", ")}
              </option>
            ))}
            <option value="">Upload new photos</option>
          </select>
        </Field>
        {!copyFrom && <PhotoPicker label="Photos" photos={photos[SLOT]} onAdd={(files, max) => add(SLOT, files, max)} onRemove={(key) => remove(SLOT, key)} />}
        {errors.photos && !copyFrom && !hasOwnPhotos && <FieldError>{errors.photos}</FieldError>}
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onClose} disabled={isPending} className={ADMIN_SECONDARY_BUTTON}>
          Cancel
        </button>
        <button type="submit" disabled={isPending || isProcessing} className={ADMIN_PRIMARY_BUTTON}>
          {isPending ? <Loader2 size={16} aria-hidden="true" className="animate-spin" /> : <Plus size={16} aria-hidden="true" />} Add combination
        </button>
      </div>
    </form>
  );
};

export default AddCombinationForm;
