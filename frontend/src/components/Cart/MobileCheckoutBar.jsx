import { ArrowRight } from "lucide-react";
import { BRAND_GRADIENT, FOCUS_RING } from "../../constants/customerTheme";
import { formatPrice } from "../../utils/product";

// Phones / tablets: total + Checkout floating above the tabs (the summary card sits below the items there)
const MobileCheckoutBar = ({ total, itemCount, canCheckout, onCheckout }) => (
  <div className="fixed inset-x-3 bottom-[calc(0.5rem+var(--tab-bar))] z-40 mx-auto max-w-[30rem] rounded-[22px] glass-solid py-3 pl-5 pr-3 lg:hidden">
    <div className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[11.5px] font-semibold text-ink-soft">
          Total ({itemCount} {itemCount === 1 ? "item" : "items"})
        </p>
        <p className="text-[19px] font-bold leading-tight text-ink">{formatPrice(total)}</p>
      </div>
      <button
        type="button"
        onClick={onCheckout}
        disabled={!canCheckout}
        className={`inline-flex h-13 flex-shrink-0 items-center gap-2 rounded-btn px-6 text-base font-semibold text-white ${BRAND_GRADIENT} active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none transition-all duration-200 ${FOCUS_RING}`}
      >
        Checkout
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </div>
  </div>
);

export default MobileCheckoutBar;
