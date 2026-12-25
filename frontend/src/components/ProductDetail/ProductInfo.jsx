import { Heart, Leaf, ShieldCheck, Truck } from "lucide-react";
import OptionSelector from "./OptionSelector";
import VariantSelector from "./VariantSelector";
import QuantityStepper from "./QuantityStepper";
import PurchaseButtons from "./PurchaseButtons";
import WishlistButton from "../common/WishlistButton";
import { useWishlistIds, wishlistKeyOf } from "../../hooks/Wishlist/WishlistHooks";
import {
  CATEGORY_LABELS,
  LOW_STOCK_LIMIT,
  categoryOf,
  formatPrice,
  getProductBadges,
  isPadProduct,
  percentOff,
  productTitle,
} from "../../utils/product";
import { shipsFreeAlone } from "../../utils/shippingOffer";
import { useShippingOfferData } from "../../hooks/Store/StoreHooks";

const BADGE_STYLES = {
  Combo: "bg-iris-100 text-iris-700",
  New: "bg-brand-100 text-brand-700",
  "Free Delivery": "bg-teal-600 text-white",
};

// From the live shipping settings (offer is undefined while it loads)
const deliveryLabel = (product, price, offer) => {
  if (shipsFreeAlone(product, price, offer)) return "Free delivery";
  if (!offer) return "Delivery charge shown at checkout";
  const fee = `${formatPrice(offer.shippingFee)} delivery charge`;
  if (categoryOf(product) === "razors") return fee;
  if (offer.freeShippingMinAmount) return `Free delivery on pad orders of ${formatPrice(offer.freeShippingMinAmount)}+`;
  if (offer.freeShippingMinQty) return `Free delivery on ${offer.freeShippingMinQty}+ packs of pads`;
  return fee;
};

const TRUST_ITEMS = [
  { icon: Truck, label: deliveryLabel },
  { icon: Leaf, label: "100% Organic Cotton", padsOnly: true },
  { icon: ShieldCheck, label: "Secure Payment" },
];

const StockStatus = ({ stock }) => {
  if (stock <= 0) {
    return (
      <p className="flex items-center gap-2 text-[13px] font-bold text-rose-600">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-rose-500" /> Out of stock
      </p>
    );
  }
  if (stock <= LOW_STOCK_LIMIT) {
    return (
      <p className="flex items-center gap-2 text-[13px] font-bold text-rose-500">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-rose-400" /> Only {stock} left, order soon
      </p>
    );
  }
  return (
    <p className="flex items-center gap-2 text-[13px] font-bold text-emerald-700">
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500" /> In stock
    </p>
  );
};

/**
 * Right-hand column: title (the page's h1 is in the band above), price, sizes / options, quantity and purchase buttons.
 * `actionsRef` marks the buttons so the page can show the mobile sticky bar once they scroll away.
 */
const joinSizes = (sizes) => (sizes.length > 1 ? `${sizes.slice(0, -1).join(", ")} and ${sizes[sizes.length - 1]}` : sizes[0]);

// Under the size pills: other sizes of this product that are already saved (each size is saved separately)
const SavedSizesHint = ({ product, selectedId }) => {
  const { data: wishlistIds } = useWishlistIds();
  const sizes = (product.variants || [])
    .filter((v) => v._id !== selectedId && wishlistIds?.has(wishlistKeyOf(product._id, v._id)))
    .map((v) => v.optionValues?.join(", ") || v.size || v.name);
  if (sizes.length === 0) return null;
  return (
    <p className="-mt-2 flex items-center gap-1.5 text-[12.5px] font-semibold text-brand-600" aria-live="polite">
      <Heart size={13} aria-hidden="true" className="fill-brand-500" />
      {joinSizes(sizes)} {sizes.length === 1 ? "is" : "are"} in your wishlist
    </p>
  );
};

const ProductInfo = ({
  product,
  variant,
  title,
  quantity,
  maxQuantity,
  onQuantityChange,
  onSelectVariant,
  onAddToCart,
  onBuyNow,
  isPending,
  actionsRef,
}) => {
  const inStock = variant.stock > 0;
  const isPad = isPadProduct(product);
  const hasOptions = product.options?.length > 0;
  const off = percentOff(variant.price, variant.mrp);
  const shippingOffer = useShippingOfferData();
  const trustItems = TRUST_ITEMS.filter((item) => isPad || !item.padsOnly).map((item) => ({
    ...item,
    label: typeof item.label === "function" ? item.label(product, variant.price, shippingOffer) : item.label,
  }));
  const badges = getProductBadges({ ...product, price: variant.price }, { shipsFree: shipsFreeAlone(product, variant.price, shippingOffer) });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-500">{CATEGORY_LABELS[categoryOf(product)]}</p>
        <div className="mt-2 flex items-start justify-between gap-3">
          <h2 className="min-w-0 break-words font-display text-3xl leading-tight text-ink">{title}</h2>
          <WishlistButton
            productId={product._id}
            variantId={variant._id}
            name={productTitle(product.name, variant.name)}
            size={20}
            className="border border-line"
          />
        </div>
        {badges.length > 0 && (
          <ul className="mt-3 flex flex-wrap items-center gap-2">
            {badges.map((label) => (
              <li key={label} className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] ${BADGE_STYLES[label]}`}>
                {label}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-3xl font-bold text-ink">
            <span className="sr-only">Price: </span>
            {formatPrice(variant.price)}
          </span>
          {off > 0 && (
            <>
              <span className="text-sm text-ink-soft">
                MRP <s>{formatPrice(variant.mrp)}</s>
              </span>
              <span className="text-sm font-semibold text-teal-700">
                Save {formatPrice(variant.mrp - variant.price)} ({off}%)
              </span>
            </>
          )}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <StockStatus stock={variant.stock} />
          <p className="text-xs text-ink-soft">Inclusive of all taxes</p>
        </div>
      </div>

      {hasOptions && (
        <>
          <OptionSelector options={product.options} variants={product.variants} variant={variant} onSelect={onSelectVariant} />
          {variant.note && <p className="rounded-2xl bg-teal-50 px-4 py-2.5 text-sm text-teal-800">{variant.note}</p>}
          <p className="text-sm text-ink" aria-live="polite">
            <span className="text-ink-soft">Selected: </span>
            <span className="font-semibold">{[...variant.optionValues, variant.contents].filter(Boolean).join(" · ")}</span>
          </p>
        </>
      )}
      {/* A razor has no size to choose, unless it's sold in several packs */}
      {!hasOptions && (isPad || product.variants.length > 1) && (
        <VariantSelector variants={product.variants} selectedId={variant._id} onSelect={onSelectVariant} />
      )}
      <SavedSizesHint product={product} selectedId={variant._id} />

      <div ref={actionsRef} className="mt-1 flex flex-wrap items-center gap-3">
        {inStock && <QuantityStepper value={quantity} max={maxQuantity} onChange={onQuantityChange} disabled={isPending} />}
        <div className="w-full sm:w-auto sm:flex-1">
          <PurchaseButtons inStock={inStock} isPending={isPending} onAddToCart={onAddToCart} onBuyNow={onBuyNow} />
        </div>
      </div>

      <ul className="mt-2 grid gap-3 rounded-card border border-line bg-white/60 p-5 sm:grid-cols-3">
        {trustItems.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-2 text-xs text-ink-soft">
            <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-brand-500" />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ProductInfo;
