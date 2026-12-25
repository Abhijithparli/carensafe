import { useState } from "react";
import { Loader2, Package, Pencil, Save } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "../../common/ConfirmDialog";
import PhotoPicker from "./PhotoPicker";
import { Field, StatusPill } from "../adminUi";
import { ADMIN_INPUT, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";
import { useUpdateVariant } from "../../../hooks/Admin/AdminHooks";
import { usePhotoSlots } from "../../../hooks/Admin/usePhotoSlots";
import { getErrorMessage } from "../../../utils/errorMessage";
import { formatPrice, LOW_STOCK_LIMIT } from "../../../utils/product";
import { variantErrors, withoutErrors } from "../../../utils/variantOptions";

const SLOT = "new";

/** Price, stock and pack fields of one variant. form values are strings. */
export const VariantFields = ({ form, errors = {}, onChange }) => {
  const input = (name) => ({
    value: form[name],
    "aria-invalid": Boolean(errors[name]),
    onChange: (e) => onChange({ [name]: e.target.value }),
    className: ADMIN_INPUT,
  });
  return (
    <>
      <Field label="Price (₹)" required error={errors.price}>
        <input type="number" min="0" step="0.01" {...input("price")} />
      </Field>
      <Field label="MRP (₹)" optional error={errors.mrp} hint="Shown crossed out next to the price">
        <input type="number" min="0" step="0.01" {...input("mrp")} />
      </Field>
      <Field label="Stock" error={errors.stock}>
        <input type="number" min="0" step="1" {...input("stock")} />
      </Field>
      <Field label="SKU" optional>
        <input type="text" maxLength={60} {...input("sku")} />
      </Field>
      <Field label="What's inside" optional hint="Shown to customers" className="sm:col-span-2">
        <input type="text" maxLength={120} placeholder="e.g. L 20 + XL 10 + XXL 10 = 40 Nos." {...input("contents")} />
      </Field>
    </>
  );
};

const toForm = (variant) => ({
  name: variant.name || "",
  size: variant.size || "",
  price: String(variant.price ?? ""),
  mrp: String(variant.mrp ?? ""),
  stock: String(variant.stock ?? 0),
  sku: variant.sku || "",
  contents: variant.contents || "",
  pieces: String(variant.pieces ?? ""),
  note: variant.note || "",
  isActive: variant.isActive,
});

const EditForm = ({ product, variant, title, onClose }) => {
  const [form, setForm] = useState(() => toForm(variant));
  const [saved, setSaved] = useState(variant.images || []);
  const [errors, setErrors] = useState({});
  const [isConfirming, setIsConfirming] = useState(false);
  const { photos, add, remove, readyFiles, isProcessing } = usePhotoSlots();
  const { mutate, isPending } = useUpdateVariant();
  const isOption = product.options.length > 0;
  const change = (next) => {
    setForm((current) => ({ ...current, ...next }));
    setErrors((current) => withoutErrors(current, next));
  };

  // Saves that change what customers see, or delete saved photos, are confirmed first
  const removedCount = (variant.images || []).length - saved.length;
  const isHiding = variant.isActive && !form.isActive;
  const warnings = [
    isHiding && "Customers won't be able to buy it any more. Existing orders aren't affected.",
    removedCount > 0 && `${removedCount} saved photo${removedCount === 1 ? "" : "s"} will be removed.`,
  ].filter(Boolean);

  const save = () => {
    const data = new FormData();
    Object.entries(form).forEach(([field, value]) => data.append(field, value));
    data.append("existingImages", JSON.stringify(saved));
    readyFiles(SLOT).forEach((file) => data.append("images", file));
    mutate(
      { id: product._id, variantId: variant._id, formData: data },
      {
        onSuccess: () => {
          toast.success("Changes saved");
          onClose();
        },
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't save the changes")),
        onSettled: () => setIsConfirming(false),
      }
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = variantErrors(form);
    if (!isOption && !form.name.trim()) found.name = "Enter a name";
    if (!isOption && !form.size.trim()) found.size = "Enter a size";
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (warnings.length > 0) setIsConfirming(true);
    else save();
  };

  const text = (name) => ({ value: form[name], "aria-invalid": Boolean(errors[name]), onChange: (e) => change({ [name]: e.target.value }), className: ADMIN_INPUT });

  return (
    <form onSubmit={handleSubmit} noValidate className="bg-slate-50/70 p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-[15px] font-bold text-slate-900">{title}</h3>
        <label className="flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-slate-700">
          <input type="checkbox" checked={form.isActive} onChange={(e) => change({ isActive: e.target.checked })} className="h-[18px] w-[18px] accent-indigo-600" />
          On sale
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {!isOption && (
          <Field label="Variant name" required error={errors.name} className="sm:col-span-2 lg:col-span-4">
            <input type="text" {...text("name")} />
          </Field>
        )}
        <VariantFields form={form} errors={errors} onChange={change} />
        <Field label={isOption ? "Sizes" : "Size"} required={!isOption} error={errors.size} hint="For the shop filter, e.g. L/XL">
          <input type="text" {...text("size")} />
        </Field>
        <Field label="Pieces" optional>
          <input type="number" min="1" step="1" {...text("pieces")} />
        </Field>
        <Field label="Note" optional hint="A short line under the choices, e.g. how long a pack lasts" className="sm:col-span-2 lg:col-span-4">
          <input type="text" maxLength={200} {...text("note")} />
        </Field>
      </div>
      <p className="mb-2 mt-5 text-[13px] font-semibold text-slate-700">Photos</p>
      <PhotoPicker
        label={`Photos of ${title}`}
        saved={saved}
        photos={photos[SLOT]}
        onAdd={(files, max) => add(SLOT, files, max)}
        onRemove={(key) => remove(SLOT, key)}
        onRemoveSaved={(index) => setSaved(saved.filter((_, i) => i !== index))}
      />
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onClose} disabled={isPending} className={ADMIN_SECONDARY_BUTTON}>
          Cancel
        </button>
        <button type="submit" disabled={isPending || isProcessing} className={ADMIN_PRIMARY_BUTTON}>
          {isPending ? <Loader2 size={16} aria-hidden="true" className="animate-spin" /> : <Save size={16} aria-hidden="true" />} Save changes
        </button>
      </div>
      <ConfirmDialog
        open={isConfirming}
        tone="danger"
        title={`Save changes to ${title}?`}
        description={warnings.join(" ")}
        confirmLabel="Save changes"
        isPending={isPending}
        onConfirm={save}
        onCancel={() => setIsConfirming(false)}
      />
    </form>
  );
};

/** One variant of the edit page: a summary row that opens into its form. */
const VariantEditor = ({ product, variant }) => {
  const [isEditing, setIsEditing] = useState(false);
  const title = variant.optionValues?.length > 0 ? variant.optionValues.join(" · ") : variant.name;
  if (isEditing) return <EditForm product={product} variant={variant} title={title} onClose={() => setIsEditing(false)} />;

  const cover = variant.images?.[0]?.url;
  const details = [variant.contents || (variant.size && `Size ${variant.size}`), variant.sku && `SKU ${variant.sku}`].filter(Boolean).join(" · ");
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 sm:px-6">
      <div className="flex min-w-0 flex-1 basis-64 items-center gap-4">
        <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-400">
          {cover ? <img src={cover} alt="" className="h-full w-full object-cover" /> : <Package size={20} aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <h3 className={`text-[14.5px] font-semibold ${variant.isActive ? "text-slate-900" : "text-slate-400"}`}>{title}</h3>
          {details && <p className="mt-0.5 text-[13px] text-slate-500">{details}</p>}
        </div>
      </div>
      <p className="w-28 text-[14.5px] font-bold text-slate-900">
        {formatPrice(variant.price)}
        {variant.mrp > variant.price && <s className="ml-1.5 text-[13px] font-normal text-slate-400">{formatPrice(variant.mrp)}</s>}
      </p>
      <p className={`w-24 text-[13.5px] font-medium ${variant.stock === 0 ? "text-rose-600" : variant.stock <= LOW_STOCK_LIMIT ? "text-amber-700" : "text-slate-600"}`}>
        {variant.stock === 0 ? "Out of stock" : `${variant.stock} in stock`}
      </p>
      <span className="w-24">
        <StatusPill tone={variant.isActive ? "green" : "slate"}>{variant.isActive ? "On sale" : "Off sale"}</StatusPill>
      </span>
      <button type="button" onClick={() => setIsEditing(true)} aria-label={`Edit ${title}`} className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13.5px] font-semibold text-indigo-600 hover:bg-indigo-50">
        <Pencil size={15} aria-hidden="true" /> Edit
      </button>
    </div>
  );
};

export default VariantEditor;
