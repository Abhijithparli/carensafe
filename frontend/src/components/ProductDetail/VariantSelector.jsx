import { FOCUS_RING } from "../../constants/customerTheme";
import { formatPrice } from "../../utils/product";

const cardClass = (isSelected, inStock) => {
  if (isSelected) return "border-brand-500 bg-brand-50 text-ink";
  if (!inStock) return "cursor-not-allowed border-dashed border-line text-ink-faint";
  return "border-line text-ink hover:border-ink-faint";
};

// Size cards; out-of-stock variants stay visible but can't be picked
const VariantSelector = ({ variants, selectedId, onSelect }) => (
  <fieldset className="min-w-0">
    <legend className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-soft">Choose size</legend>
    <div className="grid grid-cols-2 gap-2.5">
      {variants.map((variant) => {
        const isSelected = variant._id === selectedId;
        const inStock = variant.stock > 0;
        return (
          <button
            key={variant._id}
            type="button"
            onClick={() => onSelect(variant._id)}
            disabled={!inStock}
            aria-pressed={isSelected}
            className={`min-w-0 rounded-2xl border-2 px-3.5 py-3 text-left transition-colors ${FOCUS_RING} ${cardClass(isSelected, inStock)}`}
          >
            <span className="flex flex-wrap items-center justify-between gap-x-2">
              <span className="min-w-0 break-words text-sm font-bold">{variant.size || "One size"}</span>
              <span className="text-sm font-semibold">{formatPrice(variant.price)}</span>
            </span>
            {(variant.pieces || !inStock) && (
              <span className={`mt-0.5 block text-xs ${inStock ? "text-ink-soft" : "font-semibold text-rose-600"}`}>
                {inStock ? `${variant.pieces} pcs` : "Out of stock"}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </fieldset>
);

export default VariantSelector;
