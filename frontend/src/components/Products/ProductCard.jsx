import { memo, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ShoppingBag, Trash2 } from "lucide-react";
import WishlistButton, { WishlistHeartButton } from "../common/WishlistButton";
import { useCartActions } from "../../hooks/Cart/CartHooks";
import { usePrefetchProduct } from "../../hooks/Products/ProductHooks";
import { productDetailPath } from "../../constants/frontendRoutes";
import { cloudinaryUrl, cloudinarySrcSet } from "../../utils/cloudinary";
import { cleanName, formatPrice, getProductBadge, productTitle, LOW_STOCK_LIMIT } from "../../utils/product";
import { shipsFreeAlone } from "../../utils/shippingOffer";
import { useShippingOfferData } from "../../hooks/Store/StoreHooks";
import { FOCUS_RING } from "../../constants/customerTheme";

const IMAGE_WIDTHS = [400, 800];
const IMAGE_FIT = "absolute inset-0 h-full w-full object-contain p-3 mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-[1.03]";
const IMAGE_BACKGROUND = "bg-gradient-to-br from-[#fff4f8] via-[#fbe6f1] to-[#f4eefb]";

const ACTION = `relative isolate z-10 inline-flex h-11 w-full items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full px-2 text-[0.8125rem] font-semibold ${FOCUS_RING}`;
// Plum; the brand gradient fades in while the card is hovered
const PLUM = "bg-plum-800 text-cream before:absolute before:inset-0 before:-z-10 before:bg-brand-gradient before:opacity-0 before:transition-opacity before:duration-300 group-hover:before:opacity-100";
const DISABLED = "cursor-not-allowed bg-lavender text-ink-soft";
const HEART_POSITION = "absolute right-2.5 top-2.5 z-10 sm:right-3.5 sm:top-3.5";

// Card buttons sit inside the card's link overlay: stop them from also opening the detail page
const stopCardClick = (e) => {
  e.preventDefault();
  e.stopPropagation();
};

// Second image fades in on hover (mouse only); it's only requested after the first hover
const ProductImage = ({ image, hoverImage, showHover, alt, className }) => {
  const props = (url) => ({
    src: cloudinaryUrl(url, 400),
    srcSet: cloudinarySrcSet(url, IMAGE_WIDTHS),
    sizes: "(min-width: 1280px) 370px, (min-width: 1024px) 31vw, 50vw",
    width: 400,
    height: 400,
    decoding: "async",
    className: IMAGE_FIT,
  });
  return (
    <div className={`relative aspect-square overflow-hidden ${IMAGE_BACKGROUND} ${className}`}>
      {image ? (
        <>
          <img {...props(image)} alt={alt} loading="lazy" />
          {hoverImage && showHover && (
            // Opaque, isolated layer so the multiply blend doesn't show the first image through it
            <div aria-hidden="true" className={`absolute inset-0 isolate opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${IMAGE_BACKGROUND}`}>
              <img {...props(hoverImage)} alt="" />
            </div>
          )}
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-brand-300">
          <Package size={40} aria-hidden="true" />
        </div>
      )}
    </div>
  );
};

// "from ₹220" when the matching variants differ in price
const Price = ({ item }) => (
  <p className="flex flex-wrap items-baseline gap-x-1.5">
    {item.minPrice !== item.maxPrice && <span className="text-xs text-ink-soft">from</span>}
    <span className="text-[1.0625rem] font-bold tracking-tight text-ink">{formatPrice(item.minPrice)}</span>
    {item.minPrice === item.maxPrice && item.defaultVariant.mrp > item.minPrice && (
      <s className="text-[0.8125rem] text-ink-faint">{formatPrice(item.defaultVariant.mrp)}</s>
    )}
  </p>
);

/**
 * Storefront product card (one item = one product from GET /user/products, with its default variant).
 * mode "wishlist" (items from GET /user/wishlist, one per saved variant): filled heart and Remove both call
 * `onRemove(item)`, Move to Cart replaces Add to Cart, and `isAvailable: false` items are greyed out with only Remove.
 */
const ProductCard = ({ item, mode = "shop", onRemove }) => {
  const { addToCart, moveToCart } = useCartActions();
  const prefetchProduct = usePrefetchProduct();
  const [hasHovered, setHasHovered] = useState(false);

  const isWishlistMode = mode === "wishlist";
  const isAvailable = item.isAvailable !== false;
  const variant = item.defaultVariant;
  const [image, hoverImage] = variant.images || [];
  // One card for a product sold in option combinations: named after the product, and bought from its page
  const hasOptions = item.optionCount > 1;
  // A product deleted from the catalogue has no name left
  const name = (hasOptions ? cleanName(item.name) : productTitle(item.name, variant.name)) || "Unavailable product";
  const inStock = item.inStock;
  const shippingOffer = useShippingOfferData();
  const badge = isAvailable
    ? getProductBadge({ ...item, price: variant.price }, { shipsFree: shipsFreeAlone(item, variant.price, shippingOffer) })
    : null;
  const detailPath = productDetailPath(item._id, variant._id);
  const lineItem = { productId: item._id, variantId: variant._id, quantity: 1 };
  const sizes = item.sizes?.filter(Boolean) || [];
  const meta = isWishlistMode
    ? variant.contents || [variant.size && `Size ${variant.size}`, variant.pieces && `${variant.pieces} pcs`].filter(Boolean).join(" · ")
    : [sizes.length > 0 && `Size ${sizes.join(", ")}`, !hasOptions && variant.pieces && `${variant.pieces} pcs`].filter(Boolean).join(" · ");

  // Hover / focus / touch prefetches the detail data so the page opens without waiting for the API
  const handleIntent = () => prefetchProduct(item._id);
  const intentProps = { onMouseEnter: handleIntent, onFocus: handleIntent, onTouchStart: handleIntent };
  const handlePointerEnter = (e) => {
    if (e.pointerType === "mouse" && !hasHovered) setHasHovered(true);
  };
  const handleAdd = (e) => {
    stopCardClick(e);
    addToCart(lineItem);
  };
  // Adds one of this saved size to the cart, then removes only this wishlist item (see useCartActions)
  const handleMove = (e) => {
    stopCardClick(e);
    moveToCart({ ...lineItem, wishlistItemId: item.wishlistItemId });
  };
  const handleRemove = (e) => {
    stopCardClick(e);
    onRemove(item);
  };

  let action;
  if (!isAvailable) {
    action = <p className={`${ACTION} ${DISABLED}`}>No longer available</p>;
  } else if (hasOptions && !isWishlistMode) {
    action = (
      <Link to={detailPath} {...intentProps} aria-label={`Choose options for ${name}`} className={`${ACTION} ${PLUM}`}>
        Choose options
      </Link>
    );
  } else if (!inStock) {
    action = (
      <button type="button" disabled className={`${ACTION} ${DISABLED}`}>
        Out of stock
      </button>
    );
  } else {
    action = (
      <button
        type="button"
        onClick={isWishlistMode ? handleMove : handleAdd}
        aria-label={isWishlistMode ? `Move ${name} to cart` : `Add ${name} to cart`}
        className={`${ACTION} ${PLUM}`}
      >
        <ShoppingBag aria-hidden="true" className="hidden h-4 w-4 sm:block" />
        {isWishlistMode ? "Move to Cart" : "Add to Cart"}
      </button>
    );
  }

  return (
    <article
      onPointerEnter={handlePointerEnter}
      className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-plum-800/7 bg-cream shadow-[0_1px_2px_rgba(36,21,37,0.03)] transition-[transform,box-shadow,background-color] duration-300 ease-out hover:-translate-y-1 hover:bg-white hover:shadow-[0_10px_30px_-12px_rgba(36,21,37,0.16)]"
    >
      <ProductImage image={image} hoverImage={hoverImage} showHover={hasHovered} alt={name} className={isAvailable ? "" : "opacity-50 grayscale"} />
      {badge && (
        <span className="pointer-events-none absolute left-2.5 top-2.5 max-w-[calc(100%-4rem)] truncate rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-plum-800 backdrop-blur-sm sm:left-3.5 sm:top-3.5">
          {badge}
        </span>
      )}
      {/* Which combination to save is only known once the options are chosen */}
      {isWishlistMode ? (
        <WishlistHeartButton isWishlisted onClick={() => onRemove(item)} name={name} compact className={HEART_POSITION} />
      ) : (
        !hasOptions && <WishlistButton productId={item._id} variantId={variant._id} name={name} compact className={HEART_POSITION} />
      )}

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ink sm:text-[0.9375rem]">
          {isAvailable ? (
            // Stretches over the whole card; the card's buttons sit above it (z-10)
            <Link
              to={detailPath}
              {...intentProps}
              className="after:absolute after:inset-0 after:rounded-[22px] hover:text-brand-600 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-brand-500/40"
            >
              {name}
            </Link>
          ) : (
            <span className="text-ink-faint">{name}</span>
          )}
        </h3>
        {meta && <p className="mt-1 line-clamp-2 text-[0.8125rem] text-ink-soft">{meta}</p>}
        {isAvailable && (
          <div className="mt-3 sm:mt-4">
            <Price item={item} />
            {!hasOptions && variant.stock > 0 && variant.stock <= LOW_STOCK_LIMIT && (
              <p className="mt-0.5 text-xs font-semibold text-rose-600">Only {variant.stock} left</p>
            )}
          </div>
        )}
        <div className="mt-auto flex flex-col items-center gap-1 pt-4 sm:gap-2.5 sm:pt-5">
          {action}
          {isWishlistMode ? (
            <button
              type="button"
              onClick={handleRemove}
              aria-label={`Remove ${name} from wishlist`}
              className={`relative z-10 inline-flex min-h-11 items-center gap-1.5 rounded-sm px-2 text-xs font-semibold text-ink-soft transition-colors hover:text-brand-500 sm:min-h-0 ${FOCUS_RING}`}
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              Remove
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="inline-flex min-h-9 items-center text-xs font-semibold text-ink-soft underline decoration-plum-800/20 underline-offset-4 transition-colors group-hover:text-brand-500 sm:min-h-0"
            >
              View Details
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default memo(ProductCard);
