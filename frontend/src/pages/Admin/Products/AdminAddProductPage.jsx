import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Layers, Loader2, Package, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useCreateProduct } from "../../../hooks/Admin/AdminHooks";
import { usePhotoSlots } from "../../../hooks/Admin/usePhotoSlots";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { Field, FieldError, FormSection, PageHeader } from "../../../components/Admin/adminUi";
import { ADMIN_CARD, ADMIN_INPUT, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../../../components/Admin/Orders/adminOrderStyles";
import CombinationTable from "../../../components/Admin/Products/CombinationTable";
import OptionBuilder from "../../../components/Admin/Products/OptionBuilder";
import PhotoPicker from "../../../components/Admin/Products/PhotoPicker";
import { FRONTEND_ROUTES, adminProductPath } from "../../../constants/frontendRoutes";
import { getErrorMessage } from "../../../utils/errorMessage";
import { MAX_COMBINATIONS, MAX_FILES, combinationKey, combinationsOf, mrpError, priceError, stockError } from "../../../utils/variantOptions";

let nextId = 0;
const newId = () => `id${nextId++}`;
const newVariant = () => ({ id: newId(), variantName: "", size: "", price: "", stock: "" });
const newGroup = () => ({ id: newId(), name: "", values: [] });
const EMPTY_ROW = { price: "", mrp: "", stock: "", sku: "", isSold: true };
const SHARED = "shared";

const MODES = [
  { key: "simple", icon: Package, title: "Simple variants", text: "A short list, each with its own name, size and price. Shown as separate products in the shop." },
  { key: "options", icon: Layers, title: "Option combinations", text: "Customers choose step by step, e.g. Type, then Pack. Shown as one product in the shop." },
];

const ModePicker = ({ mode, onChange }) => (
  <fieldset className="grid gap-3 sm:grid-cols-2">
    <legend className="sr-only">How is this product sold?</legend>
    {MODES.map(({ key, icon: Icon, title, text }) => {
      const isOn = key === mode;
      return (
        <label
          key={key}
          className={`flex cursor-pointer gap-3 rounded-xl border-2 p-4 transition-colors focus-within:ring-4 focus-within:ring-indigo-500/15 ${
            isOn ? "border-indigo-600 bg-indigo-50/50" : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <input type="radio" name="mode" value={key} checked={isOn} onChange={() => onChange(key)} className="sr-only" />
          <Icon size={20} aria-hidden="true" className={`mt-0.5 flex-shrink-0 ${isOn ? "text-indigo-600" : "text-slate-400"}`} />
          <span>
            <span className="block text-[14px] font-bold text-slate-900">{title}</span>
            <span className="mt-0.5 block text-[13px] leading-relaxed text-slate-500">{text}</span>
          </span>
        </label>
      );
    })}
  </fieldset>
);

const AdminAddProductPage = () => {
  usePageTitle("Admin · Add Product");
  const navigate = useNavigate();
  const { mutate: createProduct, isPending } = useCreateProduct();
  const photoSlots = usePhotoSlots();
  const { photos, add, remove, clear, readyFiles, isProcessing } = photoSlots;
  const formRef = useRef(null);

  const [details, setDetails] = useState({ name: "", description: "" });
  const [mode, setMode] = useState("simple");
  // Problems are shown after the first try to publish, then kept up to date while they're fixed
  const [showErrors, setShowErrors] = useState(false);
  // Simple variants
  const [variants, setVariants] = useState(() => [newVariant()]);
  // Option combinations. Rows and contents are kept by key, so removing and re-adding a choice doesn't lose them
  const [groups, setGroups] = useState(() => [newGroup(), newGroup()]);
  const [rows, setRows] = useState({});
  const [contents, setContents] = useState({});

  const combinations = combinationsOf(groups);
  const lastGroup = groups[groups.length - 1];
  const rowOf = (key) => rows[key] || EMPTY_ROW;
  const sold = combinations.filter((values) => rowOf(combinationKey(values)).isSold);

  const updateRow = (key, change) => setRows((all) => ({ ...all, [key]: { ...(all[key] || EMPTY_ROW), ...change } }));
  const fillAll = (change) =>
    setRows((all) => ({ ...all, ...Object.fromEntries(combinations.map(combinationKey).map((key) => [key, { ...(all[key] || EMPTY_ROW), ...change }])) }));
  const updateVariant = (id, change) => setVariants((all) => all.map((variant) => (variant.id === id ? { ...variant, ...change } : variant)));

  const fillExample = () =>
    setGroups([
      { ...newGroup(), name: "Type", values: ["Herbal Cooling", "Non-Cooling"] },
      { ...newGroup(), name: "Pack", values: ["Mixed Sizes", "L-Size", "XL-Size", "XXL-Size"] },
    ]);

  const photoError = (slot) => {
    if ((photos[slot] || []).some((photo) => photo.status === "error")) return "Remove the photos that couldn't be used.";
    return readyFiles(slot).length === 0 ? "Add at least one photo." : null;
  };

  // { field: message }, nested per variant / option / combination; empty when everything is fine
  const validate = () => {
    const found = {};
    if (!details.name.trim()) found.name = "Enter a product name";
    if (!details.description.trim()) found.description = "Enter a description";

    if (mode === "simple") {
      variants.forEach((variant) => {
        const own = {};
        if (!variant.variantName.trim()) own.variantName = "Enter a name";
        if (!variant.size.trim()) own.size = "Enter a size";
        if (priceError(variant.price)) own.price = priceError(variant.price);
        if (stockError(variant.stock)) own.stock = stockError(variant.stock);
        if (photoError(variant.id)) own.photos = photoError(variant.id);
        if (Object.keys(own).length > 0) found[variant.id] = own;
      });
      return found;
    }

    const names = groups.map((group) => group.name.trim().toLowerCase());
    groups.forEach((group, index) => {
      if (!names[index]) found[group.id] = "Name this option, or remove it";
      else if (names.indexOf(names[index]) !== index) found[group.id] = "Another option has this name";
      else if (group.values.length === 0) found[group.id] = "Add at least one choice";
    });
    if (combinations.length > MAX_COMBINATIONS) found.combinations = `That's ${combinations.length} combinations. The limit is ${MAX_COMBINATIONS}.`;
    else if (combinations.length > 0 && sold.length === 0) found.combinations = "Tick at least one combination to sell.";
    sold.forEach((values) => {
      const key = combinationKey(values);
      const row = rowOf(key);
      const own = {};
      if (priceError(row.price)) own.price = priceError(row.price);
      else if (mrpError(row.mrp, row.price)) own.mrp = mrpError(row.mrp, row.price);
      if (stockError(row.stock)) own.stock = stockError(row.stock);
      if (Object.keys(own).length > 0) found[key] = own;
    });
    const needsShared = sold.some((values) => readyFiles(combinationKey(values)).length === 0);
    if ((needsShared || (photos[SHARED] || []).length > 0) && photoError(SHARED)) found.shared = photoError(SHARED);
    const fileCount = readyFiles(SHARED).length + sold.reduce((total, values) => total + readyFiles(combinationKey(values)).length, 0);
    if (fileCount > MAX_FILES) found.shared = `${fileCount} photos is too many at once (limit ${MAX_FILES}). Add some later on the edit page.`;
    return found;
  };

  const errors = showErrors ? validate() : {};

  const buildFormData = () => {
    const data = new FormData();
    data.append("name", details.name.trim());
    data.append("description", details.description.trim());
    const appendPhotos = (field, slot) => readyFiles(slot).forEach((file) => data.append(field, file));

    if (mode === "simple") {
      data.append("variants", JSON.stringify(variants.map(({ variantName, size, price, stock }) => ({ variantName, size, price, stock }))));
      variants.forEach((variant, index) => appendPhotos(`images_${index}`, variant.id));
      return data;
    }
    data.append("options", JSON.stringify(groups.map(({ name, values }) => ({ name, values }))));
    data.append(
      "variants",
      JSON.stringify(
        sold.map((optionValues) => {
          const { price, mrp, stock, sku } = rowOf(combinationKey(optionValues));
          return { optionValues, price, mrp, stock, sku, contents: contents[optionValues[optionValues.length - 1]] || "" };
        })
      )
    );
    appendPhotos("images_shared", SHARED);
    sold.forEach((values, index) => appendPhotos(`images_${index}`, combinationKey(values)));
    return data;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Object.keys(validate()).length > 0) {
      setShowErrors(true);
      toast.error("Some details are missing. Check the fields marked in red.");
      requestAnimationFrame(() => formRef.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    createProduct(buildFormData(), {
      onSuccess: (response) => {
        toast.success("Product published");
        navigate(response?.data?._id ? adminProductPath(response.data._id) : FRONTEND_ROUTES.ADMIN_PRODUCTS);
      },
      onError: (error) => toast.error(getErrorMessage(error, "Couldn't publish the product")),
    });
  };

  const detail = (name) => ({
    value: details[name],
    "aria-invalid": Boolean(errors[name]),
    onChange: (e) => setDetails({ ...details, [name]: e.target.value }),
  });

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6">
      <PageHeader title="Add product" description="It goes live in the shop as soon as you publish." back={{ to: FRONTEND_ROUTES.ADMIN_PRODUCTS, label: "Products" }} />

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <FormSection step={1} title="Product details">
          <div className="flex flex-col gap-5">
            <Field label="Product name" required error={errors.name}>
              <input type="text" {...detail("name")} placeholder="e.g. Family Combo Pack" className={ADMIN_INPUT} />
            </Field>
            <Field label="Description" required error={errors.description}>
              <textarea {...detail("description")} rows={4} placeholder="What it is, who it's for and what's in the pack" className={`${ADMIN_INPUT} h-auto py-3`} />
            </Field>
          </div>
        </FormSection>

        <FormSection step={2} title="How is it sold?">
          <ModePicker
            mode={mode}
            onChange={(next) => {
              setMode(next);
              setShowErrors(false);
            }}
          />
        </FormSection>

        {mode === "simple" && (
          <>
            {variants.map((variant, index) => {
              const own = errors[variant.id] || {};
              const input = (name) => ({
                value: variant[name],
                "aria-invalid": Boolean(own[name]),
                onChange: (e) => updateVariant(variant.id, { [name]: e.target.value }),
                className: ADMIN_INPUT,
              });
              return (
                <FormSection
                  key={variant.id}
                  step={index === 0 ? 3 : undefined}
                  title={variants.length > 1 ? `Variant ${index + 1}` : "Variant"}
                  action={
                    variants.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          clear(variant.id);
                          setVariants(variants.filter((other) => other.id !== variant.id));
                        }}
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 size={15} aria-hidden="true" /> Remove
                      </button>
                    )
                  }
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Variant name" required error={own.variantName}>
                      <input type="text" {...input("variantName")} placeholder="e.g. Pack of 30" />
                    </Field>
                    <Field label="Size" required error={own.size}>
                      <input type="text" {...input("size")} placeholder="e.g. XL, or L/XL for mixed" />
                    </Field>
                    <Field label="Price (₹)" required error={own.price}>
                      <input type="number" min="0" step="0.01" {...input("price")} placeholder="0" />
                    </Field>
                    <Field label="Stock" error={own.stock} hint="Leave empty for 0">
                      <input type="number" min="0" step="1" {...input("stock")} placeholder="0" />
                    </Field>
                  </div>
                  <p className="mb-2 mt-5 text-[13px] font-semibold text-slate-700">Photos</p>
                  <PhotoPicker
                    label={`Photos of variant ${index + 1}`}
                    photos={photos[variant.id]}
                    onAdd={(files, max) => add(variant.id, files, max)}
                    onRemove={(key) => remove(variant.id, key)}
                  />
                  {own.photos && <FieldError>{own.photos}</FieldError>}
                </FormSection>
              );
            })}
            <button type="button" onClick={() => setVariants([...variants, newVariant()])} className={`${ADMIN_SECONDARY_BUTTON} self-start`}>
              <Plus size={16} aria-hidden="true" /> Add another variant
            </button>
          </>
        )}

        {mode === "options" && (
          <>
            <FormSection
              step={3}
              title="Options"
              description="Customers choose in this order. The last option is shown as cards with the price."
              action={
                groups.every((group) => !group.name && group.values.length === 0) && (
                  <button type="button" onClick={fillExample} className="h-10 rounded-xl px-3 text-[13px] font-semibold text-indigo-600 hover:bg-indigo-50">
                    Use Type and Pack example
                  </button>
                )
              }
            >
              <OptionBuilder groups={groups} onChange={setGroups} newGroup={newGroup} errors={errors} />
            </FormSection>

            {combinations.length > 0 && (
              <>
                <FormSection
                  step={4}
                  title={`What's inside each ${lastGroup.name.trim().toLowerCase() || "choice"}`}
                  description="Shown under the choice. Sizes and piece count are read from it, e.g. L 20 + XL 10 + XXL 10 = 40 Nos."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    {lastGroup.values.map((value) => (
                      <Field key={value} label={value} optional>
                        <input
                          type="text"
                          maxLength={120}
                          value={contents[value] || ""}
                          onChange={(e) => setContents({ ...contents, [value]: e.target.value })}
                          placeholder="e.g. L 40 Nos."
                          className={ADMIN_INPUT}
                        />
                      </Field>
                    ))}
                  </div>
                </FormSection>

                <FormSection step={5} title="Photos" description="Used for every combination. You can give a combination its own photos below.">
                  <PhotoPicker label="Shared photos" photos={photos[SHARED]} onAdd={(files, max) => add(SHARED, files, max)} onRemove={(key) => remove(SHARED, key)} />
                  {errors.shared && <FieldError>{errors.shared}</FieldError>}
                </FormSection>

                <FormSection
                  step={6}
                  title="Prices and stock"
                  description={`${sold.length} of ${combinations.length} combinations will be sold. Untick the ones you don't offer.`}
                >
                  {errors.combinations && (
                    <div className="mb-4">
                      <FieldError>{errors.combinations}</FieldError>
                    </div>
                  )}
                  {combinations.length <= MAX_COMBINATIONS && (
                    <CombinationTable combinations={combinations} rowOf={rowOf} onRowChange={updateRow} onFillAll={fillAll} photoSlots={photoSlots} errors={errors} />
                  )}
                </FormSection>
              </>
            )}
          </>
        )}

        <div className={`${ADMIN_CARD} sticky bottom-3 z-10 flex items-center justify-end gap-3 p-3 shadow-[0_8px_30px_rgba(15,23,42,0.10)]`}>
          <button type="button" onClick={() => navigate(FRONTEND_ROUTES.ADMIN_PRODUCTS)} disabled={isPending} className={ADMIN_SECONDARY_BUTTON}>
            Cancel
          </button>
          <button type="submit" disabled={isPending || isProcessing} className={ADMIN_PRIMARY_BUTTON}>
            {(isPending || isProcessing) && <Loader2 size={17} aria-hidden="true" className="animate-spin" />}
            {isPending ? "Publishing…" : isProcessing ? "Preparing photos…" : "Publish product"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminAddProductPage;
