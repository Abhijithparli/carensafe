import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, Upload, X, Loader2, Plus, Trash2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useCreateProduct } from "../../../hooks/Admin/AdminHooks";
import ConfirmDialog from "../../../components/common/ConfirmDialog";
import { getErrorMessage } from "../../../utils/errorMessage";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { prepareProductImage } from "../../../utils/imageResize";

const MAX_IMAGES = 3;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // the API's per-image limit
const INPUT =
  "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[14px] text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-colors";

let nextKey = 0;
const newKey = () => `k${Date.now().toString(36)}${(nextKey++).toString(36)}`;
const newVariant = () => ({ id: newKey(), variantName: "", size: "", price: "", stock: "", images: [] });

// images: [{ key, status: 'processing' | 'ready' | 'error', file?, previewUrl?, error? }]
const revokeAll = (images) => images.forEach((image) => image.previewUrl && URL.revokeObjectURL(image.previewUrl));

/**
 * One variant's fields and photos. Memoised with stable callbacks, so typing in one field re-renders only this card,
 * never the other variants or their image grids.
 */
const VariantCard = memo(function VariantCard({ variant, index, canRemove, onFieldChange, onAddFiles, onRemoveImage, onAskRemove }) {
  const field = (name) => ({ value: variant[name], onChange: (e) => onFieldChange(variant.id, name, e.target.value) });

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 relative">
      {canRemove && (
        <button
          type="button"
          onClick={() => onAskRemove(index)}
          aria-label={`Remove variant #${index + 1}`}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-500 flex items-center justify-center transition-colors"
        >
          <Trash2 size={16} />
        </button>
      )}

      <div className="flex justify-between items-center mb-5 pb-4 border-b border-slate-100">
        <h2 className="text-[15px] font-bold text-slate-800">Variant #{index + 1}</h2>
        {index === 0 && (
          <span className="text-[11px] font-bold bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-full uppercase tracking-wider mr-10">Initial</span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
        <label className="block">
          <span className="block text-[13px] font-semibold text-slate-700 mb-2">Variant Name *</span>
          <input type="text" {...field("variantName")} placeholder="e.g. Pack of 30" className={INPUT} />
        </label>
        <label className="block">
          <span className="block text-[13px] font-semibold text-slate-700 mb-2">Size *</span>
          <input type="text" {...field("size")} placeholder="e.g. XL" className={INPUT} />
        </label>
        <label className="block">
          <span className="block text-[13px] font-semibold text-slate-700 mb-2">Price (₹) *</span>
          <input type="number" {...field("price")} placeholder="0.00" min="0" step="0.01" className={INPUT} />
        </label>
        <label className="block">
          <span className="block text-[13px] font-semibold text-slate-700 mb-2">Stock Quantity *</span>
          <input type="number" {...field("stock")} placeholder="0" min="0" step="1" className={INPUT} />
        </label>
      </div>

      {/* Variant Images */}
      <div className="bg-slate-50 rounded-xl border border-slate-100 p-5">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[13px] font-bold text-slate-700">Variant Images</h3>
          <span className="text-[12px] font-semibold text-slate-500">
            {variant.images.length} / {MAX_IMAGES} Uploaded
          </span>
        </div>

        <div className="flex flex-wrap gap-4">
          {variant.images.map((image, imgIndex) => (
            <div key={image.key} className="relative w-[100px] h-[100px] rounded-xl border border-slate-200 overflow-hidden group shadow-sm bg-white">
              {image.status === "processing" ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-slate-400" role="status">
                  <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                  <span className="text-[10px] font-semibold">Optimising…</span>
                </div>
              ) : image.status === "error" ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-1 text-center text-rose-500">
                  <AlertCircle size={16} aria-hidden="true" />
                  <span className="text-[9.5px] font-semibold leading-tight">{image.error}</span>
                </div>
              ) : (
                <img src={image.previewUrl} alt={`Variant ${index + 1} image ${imgIndex + 1}`} decoding="async" className="w-full h-full object-cover" />
              )}
              {image.status !== "processing" && (
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => onRemoveImage(variant.id, image.key)}
                    aria-label={`Remove image ${imgIndex + 1}`}
                    className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-rose-500 hover:scale-110 transition-transform shadow-sm"
                  >
                    <X size={14} strokeWidth={3} />
                  </button>
                </div>
              )}
              {imgIndex === 0 && image.status === "ready" && (
                <div className="absolute top-1 left-1 bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm">COVER</div>
              )}
            </div>
          ))}

          {variant.images.length < MAX_IMAGES && (
            <label className="w-[100px] h-[100px] rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 hover:border-indigo-300 flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer">
              <div className="w-7 h-7 rounded-full bg-white shadow-sm flex items-center justify-center">
                <Upload className="text-indigo-500" size={12} />
              </div>
              <p className="text-[10px] font-bold text-indigo-900">Add Image</p>
              <input
                type="file"
                onChange={(e) => {
                  onAddFiles(variant.id, Array.from(e.target.files || []));
                  e.target.value = ""; // the same photo can be picked again after removing it
                }}
                accept="image/png, image/jpeg, image/webp, image/jpg"
                multiple
                className="hidden"
              />
            </label>
          )}
        </div>
        <p className="mt-3 text-[11.5px] text-slate-400">Photos are resized to 1600px and compressed before upload.</p>
      </div>
    </div>
  );
});

const AdminAddProductPage = () => {
  usePageTitle("Admin · Add Product");
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [variants, setVariants] = useState(() => [newVariant()]);
  const createProductMutation = useCreateProduct();
  const navigate = useNavigate();

  // Object URLs of the previews are freed when the page goes away
  const variantsRef = useRef(variants);
  useEffect(() => {
    variantsRef.current = variants;
  }, [variants]);
  useEffect(() => () => variantsRef.current.forEach((variant) => revokeAll(variant.images)), []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ── Stable, immutable variant updates (VariantCard is memoised on them) ──

  const updateVariant = useCallback((id, change) => {
    setVariants((current) => current.map((variant) => (variant.id === id ? { ...variant, ...change(variant) } : variant)));
  }, []);

  const handleFieldChange = useCallback((id, name, value) => updateVariant(id, () => ({ [name]: value })), [updateVariant]);

  const updateImage = useCallback(
    (variantId, key, change) =>
      updateVariant(variantId, (variant) => ({ images: variant.images.map((image) => (image.key === key ? { ...image, ...change } : image)) })),
    [updateVariant]
  );

  const handleAddFiles = useCallback(
    (variantId, files) => {
      const variant = variantsRef.current.find((v) => v.id === variantId);
      if (!variant || files.length === 0) return;
      if (variant.images.length + files.length > MAX_IMAGES) {
        toast.error(`You can only upload a maximum of ${MAX_IMAGES} images per variant.`);
        return;
      }
      const added = files.map((file) => ({ key: newKey(), status: "processing", source: file }));
      updateVariant(variantId, (v) => ({ images: [...v.images, ...added.map(({ key, status }) => ({ key, status }))] }));

      // Resized in a worker, one result at a time, without blocking the page
      added.forEach(async ({ key, source }) => {
        try {
          const { file, previewUrl } = await prepareProductImage(source);
          if (file.size > MAX_UPLOAD_BYTES) {
            URL.revokeObjectURL(previewUrl);
            updateImage(variantId, key, { status: "error", error: "Over 5 MB" });
            return;
          }
          // The tile may have been removed while it was being processed
          const stillThere = variantsRef.current.some((v) => v.id === variantId && v.images.some((image) => image.key === key));
          if (!stillThere) return URL.revokeObjectURL(previewUrl);
          updateImage(variantId, key, { status: "ready", file, previewUrl });
        } catch {
          updateImage(variantId, key, { status: "error", error: "Can't read image" });
        }
      });
    },
    [updateVariant, updateImage]
  );

  const handleRemoveImage = useCallback(
    (variantId, key) =>
      updateVariant(variantId, (variant) => {
        revokeAll(variant.images.filter((image) => image.key === key));
        return { images: variant.images.filter((image) => image.key !== key) };
      }),
    [updateVariant]
  );

  const addVariant = () => setVariants((current) => [...current, newVariant()]);

  // Variant waiting for "Remove" confirmation; `index` is kept after closing so the text doesn't change mid-animation
  const [removeConfirm, setRemoveConfirm] = useState({ open: false, index: 0 });
  const askRemove = useCallback((index) => setRemoveConfirm({ open: true, index }), []);
  const closeRemoveConfirm = () => setRemoveConfirm((current) => ({ ...current, open: false }));
  const handleConfirmRemove = () => {
    setVariants((current) => {
      if (current.length === 1) return current;
      revokeAll(current[removeConfirm.index].images);
      return current.filter((_, i) => i !== removeConfirm.index);
    });
    closeRemoveConfirm();
  };

  const isProcessing = variants.some((variant) => variant.images.some((image) => image.status === "processing"));

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name || !formData.description) {
      toast.error("Product name and description are required.");
      return;
    }
    if (isProcessing) {
      toast.error("Please wait until the images have finished optimising.");
      return;
    }

    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      if (!v.variantName || !v.size || !v.price) {
        toast.error(`Variant #${i + 1} is missing required fields.`);
        return;
      }
      if (v.images.some((image) => image.status === "error")) {
        toast.error(`Remove the images that couldn't be used from Variant #${i + 1}.`);
        return;
      }
      if (!v.images.some((image) => image.status === "ready")) {
        toast.error(`At least one image is required for Variant #${i + 1}.`);
        return;
      }
    }

    const submitData = new FormData();
    submitData.append("name", formData.name);
    submitData.append("description", formData.description);
    submitData.append(
      "variants",
      JSON.stringify(variants.map((v) => ({ variantName: v.variantName, size: v.size, price: v.price, stock: v.stock })))
    );
    // Images keyed by variant index (images_0, images_1, ...), the optimised files only
    variants.forEach((v, index) => {
      v.images.filter((image) => image.status === "ready").forEach((image) => submitData.append(`images_${index}`, image.file));
    });

    createProductMutation.mutate(submitData, {
      onSuccess: () => {
        toast.success("Product created successfully!");
        navigate("/admin/products");
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, "Failed to create product"));
      },
    });
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
          <Package className="text-indigo-600" size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Add New Product</h1>
          <p className="text-[13px] text-slate-500 font-medium">Create a new product with multiple variants.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-3xl flex flex-col gap-8">
        {/* Basic Information */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="text-[15px] font-bold text-slate-800 mb-5 pb-4 border-b border-slate-100">Basic Information</h2>
          <div className="space-y-5">
            <label className="block">
              <span className="block text-[13px] font-semibold text-slate-700 mb-2">Product Name *</span>
              <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="e.g. Organic Cotton Pads" className={INPUT} />
            </label>
            <label className="block">
              <span className="block text-[13px] font-semibold text-slate-700 mb-2">Description *</span>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your product clearly..."
                rows="4"
                className={`${INPUT} py-3 resize-none`}
              />
            </label>
          </div>
        </div>

        {/* Dynamic Variants */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Variants</h2>
            <button
              type="button"
              onClick={addVariant}
              className="flex items-center gap-1.5 text-[13px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Plus size={16} strokeWidth={3} />
              Add Another Variant
            </button>
          </div>

          {variants.map((variant, index) => (
            <VariantCard
              key={variant.id}
              variant={variant}
              index={index}
              canRemove={variants.length > 1}
              onFieldChange={handleFieldChange}
              onAddFiles={handleAddFiles}
              onRemoveImage={handleRemoveImage}
              onAskRemove={askRemove}
            />
          ))}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={createProductMutation.isPending || isProcessing}
          className="w-full py-3.5 bg-indigo-600 text-white text-[14px] font-bold rounded-xl shadow-[0_4px_12px_rgba(79,70,229,0.25)] hover:bg-indigo-700 hover:shadow-[0_6px_16px_rgba(79,70,229,0.3)] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
        >
          {createProductMutation.isPending ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Publishing Product...
            </>
          ) : isProcessing ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Optimising images...
            </>
          ) : (
            <>
              <Plus size={18} strokeWidth={2.5} />
              Publish Product
            </>
          )}
        </button>
      </form>

      <ConfirmDialog
        open={removeConfirm.open}
        icon={Trash2}
        title={`Remove variant #${removeConfirm.index + 1}?`}
        description="Everything entered for this variant, including its images, will be discarded."
        confirmLabel="Remove variant"
        onConfirm={handleConfirmRemove}
        onCancel={closeRemoveConfirm}
      />
    </div>
  );
};

export default AdminAddProductPage;
