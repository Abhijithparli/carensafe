import { PlaceOrderButton } from "./CheckoutSummary";
import { formatPrice } from "../../utils/product";

// Phones / tablets: total + Place Order pinned to the bottom (the summary is collapsed at the top there)
// `amountLabel` / `amount`: what is paid now ("Pay online" for wallet + online), else the total
const MobilePlaceOrderBar = ({ total, amountLabel = "Total", amount, blockedReason, canPlaceOrder, isPlacing, onPlaceOrder, buttonLabel, busyLabel }) => (
  <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 py-3 shadow-[0_-8px_24px_-12px_rgba(36,21,37,0.25)] backdrop-blur-md lg:hidden">
    <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11.5px] font-semibold text-ink-soft">{amountLabel}</p>
        <p className="text-[19px] font-bold leading-tight text-ink">{amount ?? formatPrice(total)}</p>
        {blockedReason && <p className="truncate text-[11px] text-ink-soft">{blockedReason}</p>}
      </div>
      <PlaceOrderButton
        canPlaceOrder={canPlaceOrder}
        isPlacing={isPlacing}
        onPlaceOrder={onPlaceOrder}
        label={buttonLabel}
        busyLabel={busyLabel}
        className="flex-shrink-0"
      />
    </div>
  </div>
);

export default MobilePlaceOrderBar;
