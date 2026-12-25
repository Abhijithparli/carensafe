import { AnimatePresence, m } from "framer-motion";
import PurchaseButtons from "./PurchaseButtons";
import { formatPrice } from "../../utils/product";

// Mobile-only bottom bar, shown once the main purchase buttons have scrolled out of view
const StickyPurchaseBar = ({ isVisible, variant, showSize, quantity, isPending, onAddToCart, onBuyNow }) => (
  <AnimatePresence>
    {isVisible && (
      <m.div
        role="region"
        aria-label="Quick purchase"
        initial={{ opacity: 0, y: 48 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 48 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-[90] rounded-[22px] glass-solid px-4 py-3 md:hidden"
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 max-w-[45%] flex-shrink-0">
            <p className="text-[18px] font-bold leading-none text-ink">{formatPrice(variant.price)}</p>
            <p className="mt-1 truncate text-[11px] font-semibold text-ink-soft">
              {[showSize && (variant.optionValues?.join(", ") || `Size ${variant.size}`), (quantity > 1 || !showSize) && `Qty ${quantity}`].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className="min-w-0 flex-1">
            <PurchaseButtons
              compact
              inStock={variant.stock > 0}
              isPending={isPending}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
            />
          </div>
        </div>
      </m.div>
    )}
  </AnimatePresence>
);

export default StickyPurchaseBar;
