import { Check } from "lucide-react";
import { FOCUS_RING } from "../../constants/customerTheme";
import { formatPrice } from "../../utils/product";
import { variantAfterPick } from "../../utils/variantOptions";

// Earlier options ("Choose type") are teal buttons, the last one ("Choose pack") pink cards
const TYPE_STATES = {
  selected: "border-teal-600 bg-teal-50 text-teal-700",
  soldOut: "cursor-not-allowed border-dashed border-line text-ink-faint",
  idle: "border-line text-ink-soft hover:border-ink-faint",
};
const CARD_STATES = {
  selected: "border-brand-500 bg-brand-50 text-ink",
  soldOut: "cursor-not-allowed border-dashed border-line text-ink-faint",
  idle: "border-line text-ink hover:border-ink-faint",
};

/**
 * Step-by-step choices of an option product ("1. Choose type", "2. Choose pack"). A choice is greyed out when nothing in
 * stock has it together with the choices above; picking one moves to the closest combination on sale. The last option
 * is shown as cards with the price and what's inside.
 */
const OptionSelector = ({ options, variants, variant, onSelect }) =>
  options.map((group, index) => {
    const isLast = index === options.length - 1;
    return (
      <fieldset key={group.name} className="min-w-0">
        <legend className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-soft">
          {options.length > 1 && `${index + 1}. `}Choose {group.name.toLowerCase()}
        </legend>
        <div className={`grid gap-2.5 ${isLast ? "sm:grid-cols-2" : "grid-cols-2"}`}>
          {group.values.map((value) => {
            const target = variantAfterPick(variants, variant.optionValues, index, value);
            const inStock = Boolean(target && target.stock > 0);
            const isSelected = variant.optionValues[index] === value;
            const state = isSelected ? "selected" : inStock ? "idle" : "soldOut";
            const common = {
              type: "button",
              disabled: !inStock && !isSelected,
              "aria-pressed": isSelected,
              onClick: () => target && onSelect(target._id),
            };
            const unavailable = target ? "Out of stock" : "Not available";

            if (!isLast) {
              return (
                <button
                  key={value}
                  {...common}
                  className={`flex min-h-12 flex-wrap items-center justify-center gap-x-2 rounded-2xl border-2 px-3 py-3 text-sm font-bold uppercase tracking-wide transition-colors ${FOCUS_RING} ${TYPE_STATES[state]}`}
                >
                  {isSelected && <Check aria-hidden="true" className="h-4 w-4 shrink-0" />}
                  {value}
                  {!inStock && <span className="text-xs font-semibold normal-case">({unavailable.toLowerCase()})</span>}
                </button>
              );
            }
            return (
              <button key={value} {...common} className={`rounded-2xl border-2 px-3.5 py-3 text-left transition-colors ${FOCUS_RING} ${CARD_STATES[state]}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{value}</span>
                  {target && <span className="shrink-0 text-sm font-semibold">{formatPrice(target.price)}</span>}
                </span>
                {target?.contents && <span className="mt-0.5 block text-xs text-ink-soft">{target.contents}</span>}
                {!inStock && <span className="mt-0.5 block text-xs font-semibold text-rose-600">{unavailable}</span>}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  });

export default OptionSelector;
