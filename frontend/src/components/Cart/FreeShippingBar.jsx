import { Truck } from "lucide-react";
import { formatPrice } from "../../utils/product";
import { freeShippingHint } from "../../utils/checkout";

// Native <progress> (accessible, no inline width), styled through its pseudo-elements
const PROGRESS =
  "mt-2.5 block h-2 w-full appearance-none overflow-hidden rounded-full bg-brand-100 [&::-webkit-progress-bar]:bg-brand-100 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-gradient-to-r [&::-webkit-progress-value]:from-brand-500 [&::-webkit-progress-value]:to-brand-700 [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-brand-500";

const Highlight = ({ children }) => <span className="font-bold text-brand-600">{children}</span>;

/**
 * "Delivery is ₹50. Add ₹120 more of pads, or a combo pack, for FREE delivery." (razors don't count) for a hint from freeShippingHint (the rules come
 * from Admin › Settings; a rule that's off isn't mentioned). Shared with the checkout summary.
 */
export const FreeShippingText = ({ shippingFee, hint }) => {
  const { unitsLeft, amountLeft } = hint;
  const parts = [];
  if (unitsLeft) parts.push(<Highlight key="units">{unitsLeft} more {unitsLeft === 1 ? "pad pack" : "pad packs"}</Highlight>);
  if (amountLeft) parts.push(<Highlight key="amount">{formatPrice(amountLeft)} more of pads</Highlight>);

  return (
    <span>
      Delivery is <Highlight>{formatPrice(shippingFee)}</Highlight> on this order.
      {parts.length > 0 && (
        <>
          {" "}Add {parts[0]}
          {parts[1] && <> or {parts[1]}</>}, or a combo pack, for FREE delivery.
        </>
      )}
    </span>
  );
};

// The delivery fee and progress towards free delivery, or the free-delivery message.
const FreeShippingBar = ({ summary }) => {
  const hint = freeShippingHint(summary);

  if (!hint) {
    return (
      <p className="flex items-center gap-2.5 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-[13.5px] font-semibold text-emerald-700">
        <Truck size={18} aria-hidden="true" className="flex-shrink-0" />
        This order ships FREE 🎉
      </p>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-brand-50 px-4 py-3">
      <p className="flex flex-wrap items-center gap-x-1.5 text-[13.5px] font-semibold text-ink">
        <Truck size={18} aria-hidden="true" className="flex-shrink-0 text-brand-600" />
        <FreeShippingText shippingFee={summary.shippingFee} hint={hint} />
      </p>
      {hint.progress && (
        <progress value={hint.progress.value} max={hint.progress.max} aria-label="Progress towards free delivery" className={PROGRESS} />
      )}
    </div>
  );
};

export default FreeShippingBar;
