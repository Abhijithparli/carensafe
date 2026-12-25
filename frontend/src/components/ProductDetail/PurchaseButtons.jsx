import { Loader2, ShoppingBag } from "lucide-react";
import { BTN_GRADIENT, BTN_OUTLINE } from "../../constants/customerTheme";

const SIZES = {
  regular: "h-13 px-5 text-base",
  compact: "h-11 px-2 text-[13px]",
};

// Add to Cart + Buy Now (info panel and the mobile sticky bar); one clear disabled button when out of stock
const PurchaseButtons = ({ inStock, isPending = false, onAddToCart, onBuyNow, compact = false }) => {
  const size = compact ? SIZES.compact : SIZES.regular;

  if (!inStock) {
    return (
      <button type="button" disabled className={`${BTN_OUTLINE} ${size} w-full`}>
        Out of Stock
      </button>
    );
  }

  const Icon = isPending ? Loader2 : ShoppingBag;
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3">
      <button type="button" onClick={onAddToCart} disabled={isPending} className={`${BTN_GRADIENT} ${size}`}>
        {(isPending || !compact) && <Icon aria-hidden="true" className={`h-4 w-4 shrink-0 ${isPending ? "animate-spin" : ""}`} />}
        Add to Cart
      </button>
      <button type="button" onClick={onBuyNow} disabled={isPending} className={`${BTN_OUTLINE} ${size}`}>
        Buy Now
      </button>
    </div>
  );
};

export default PurchaseButtons;
