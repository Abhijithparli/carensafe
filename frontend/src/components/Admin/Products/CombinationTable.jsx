import { Fragment, useState } from "react";
import { ChevronDown, ImagePlus } from "lucide-react";
import { ADMIN_INPUT, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";
import { Field, FieldError } from "../adminUi";
import PhotoPicker from "./PhotoPicker";
import { combinationKey } from "../../../utils/variantOptions";

const CELL_INPUT = `${ADMIN_INPUT} min-w-[96px]`;
const EMPTY_FILL = { price: "", mrp: "", stock: "" };

// Same price / MRP / stock for every row at once
const FillAll = ({ onApply }) => {
  const [fill, setFill] = useState(EMPTY_FILL);
  const filled = Object.fromEntries(Object.entries(fill).filter(([, value]) => value !== ""));
  const input = (name) => ({
    type: "number",
    min: "0",
    value: fill[name],
    onChange: (e) => setFill({ ...fill, [name]: e.target.value }),
    className: ADMIN_INPUT,
  });
  const apply = () => {
    onApply(filled);
    setFill(EMPTY_FILL);
  };
  return (
    <div className="mb-5 grid grid-cols-2 items-end gap-3 rounded-xl bg-indigo-50/60 p-4 sm:grid-cols-4">
      <Field label="Price (₹)">
        <input {...input("price")} step="0.01" placeholder="699" />
      </Field>
      <Field label="MRP (₹)">
        <input {...input("mrp")} step="0.01" placeholder="909" />
      </Field>
      <Field label="Stock">
        <input {...input("stock")} step="1" placeholder="100" />
      </Field>
      <button type="button" onClick={apply} disabled={Object.keys(filled).length === 0} className={ADMIN_SECONDARY_BUTTON}>
        Fill all rows
      </button>
    </div>
  );
};

/**
 * One row per combination. rows: { [key]: { price, mrp, stock, sku, isSold } }; photos: usePhotoSlots(), slot = key.
 */
const CombinationTable = ({ combinations, rowOf, onRowChange, onFillAll, photoSlots, errors = {} }) => {
  const [openKey, setOpenKey] = useState(null);
  const { photos, add, remove } = photoSlots;

  return (
    <>
      <FillAll onApply={onFillAll} />
      <div className="-mx-5 overflow-x-auto sm:-mx-6">
        <table className="w-full min-w-[860px] text-left text-[14px]">
          <thead>
            <tr className="border-b border-slate-200 text-[12.5px] font-semibold text-slate-500">
              <th scope="col" className="py-2.5 pl-5 pr-3 sm:pl-6">Sell</th>
              <th scope="col" className="px-3 py-2.5">Combination</th>
              <th scope="col" className="w-[130px] px-2 py-2.5">Price (₹) *</th>
              <th scope="col" className="w-[130px] px-2 py-2.5">MRP (₹)</th>
              <th scope="col" className="w-[120px] px-2 py-2.5">Stock</th>
              <th scope="col" className="w-[160px] px-2 py-2.5">SKU</th>
              <th scope="col" className="py-2.5 pl-2 pr-5 sm:pr-6">Photos</th>
            </tr>
          </thead>
          <tbody>
            {combinations.map((values) => {
              const key = combinationKey(values);
              const row = rowOf(key);
              const name = values.join(", ");
              const own = photos[key] || [];
              const rowErrors = errors[key] || {};
              const isOpen = openKey === key;
              const input = (field, label) => ({
                value: row[field],
                disabled: !row.isSold,
                "aria-label": `${label} for ${name}`,
                "aria-invalid": Boolean(rowErrors[field]),
                onChange: (e) => onRowChange(key, { [field]: e.target.value }),
                className: CELL_INPUT,
              });
              return (
                <Fragment key={key}>
                  <tr className={`align-top ${isOpen ? "" : "border-b border-slate-100"} ${row.isSold ? "" : "bg-slate-50 text-slate-400"}`}>
                    <td className="py-3 pl-5 pr-3 sm:pl-6">
                      <input
                        type="checkbox"
                        checked={row.isSold}
                        onChange={(e) => onRowChange(key, { isSold: e.target.checked })}
                        aria-label={`Sell ${name}`}
                        className="mt-3 h-[18px] w-[18px] cursor-pointer accent-indigo-600"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <p className={`pt-2.5 font-semibold ${row.isSold ? "text-slate-800" : "text-slate-400"}`}>{values.join(" · ")}</p>
                    </td>
                    <td className="px-2 py-3">
                      <input type="number" min="0" step="0.01" {...input("price", "Price")} />
                      {rowErrors.price && <FieldError>{rowErrors.price}</FieldError>}
                    </td>
                    <td className="px-2 py-3">
                      <input type="number" min="0" step="0.01" {...input("mrp", "MRP")} />
                      {rowErrors.mrp && <FieldError>{rowErrors.mrp}</FieldError>}
                    </td>
                    <td className="px-2 py-3">
                      <input type="number" min="0" step="1" {...input("stock", "Stock")} />
                      {rowErrors.stock && <FieldError>{rowErrors.stock}</FieldError>}
                    </td>
                    <td className="px-2 py-3">
                      <input type="text" maxLength={60} placeholder="Optional" {...input("sku", "SKU")} />
                    </td>
                    <td className="py-3 pl-2 pr-5 sm:pr-6">
                      <button
                        type="button"
                        disabled={!row.isSold}
                        onClick={() => setOpenKey(isOpen ? null : key)}
                        aria-expanded={isOpen}
                        aria-label={`Photos for ${name}`}
                        className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-[13px] font-semibold text-indigo-600 hover:bg-indigo-50 disabled:text-slate-400 disabled:hover:bg-transparent"
                      >
                        <ImagePlus size={16} aria-hidden="true" />
                        {own.length > 0 ? `${own.length} own` : "Shared"}
                        <ChevronDown size={14} aria-hidden="true" className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                    </td>
                  </tr>
                  {isOpen && (
                    <tr className="border-b border-slate-100">
                      <td colSpan={7} className="px-5 pb-5 sm:px-6">
                        <p className="mb-3 text-[13px] text-slate-500">
                          Photos added here replace the shared ones for <span className="font-semibold text-slate-700">{name}</span>.
                        </p>
                        <PhotoPicker label={`Photos of ${name}`} photos={own} onAdd={(files, max) => add(key, files, max)} onRemove={(photoKey) => remove(key, photoKey)} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default CombinationTable;
