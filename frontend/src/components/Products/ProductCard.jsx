import { memo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import WishlistButton, { WishlistHeartButton } from "../common/WishlistButton";
import { useCartActions } from "../../hooks/Cart/CartHooks";
import { usePrefetchProduct } from "../../hooks/Products/ProductHooks";
import { productDetailPath } from "../../constants/frontendRoutes";
import { cloudinaryUrl, cloudinarySrcSet } from "../../utils/cloudinary";
import { cleanName, formatPrice, getProductBadge, productTitle, LOW_STOCK_LIMIT } from "../../utils/product";
import { startPhotoMorph } from "../../utils/photoMorph";
import { shipsFreeAlone } from "../../utils/shippingOffer";
import { useShippingOfferData } from "../../hooks/Store/StoreHooks";
import { FOCUS_RING } from "../../constants/customerTheme";

const IMAGE_WIDTHS = [400, 800];
const IMAGE_FIT =
  "absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-glide group-hover:scale-105";
const IMAGE_BACKGROUND = "bg-iris-100";

const ACTION = `relative z-10 inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-btn px-2 text-sm font-semibold transition-[transform,background-color] duration-300 ease-glide active:scale-[0.96] ${FOCUS_RING}`;
const PLUM =
  "sheen bg-plum-800 text-cream before:absolute before:inset-0 before:-z-10 before:bg-brand-gradient before:opacity-0 before:transition-opacity before:duration-500 group-hover:before:opacity-100";
const DISABLED = "cursor-not-allowed bg-lavender text-ink-soft";
const HEART_POSITION = "absolute right-2.5 top-2.5 z-10 sm:right-3 sm:top-3";
const GLASS_PILL = "glass pointer-events-none absolute rounded-full";
const MAX_SIZE_CHIPS = 4;

// Card buttons sit inside the card's link overlay: stop them from also opening the detail page
const stopCardClick = (e) => {
  e.preventDefault();
  e.stopPropagation();
};

// Second image fades in on hover (mouse only); it's only requested after the first hover
const ProductImage = ({ photoRef, image, hoverImage, showHover, alt, className, children }) => {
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
    <div className="relative">
      <div ref={photoRef} className={`relative aspect-square overflow-hidden ${IMAGE_BACKGROUND} ${className}`}>
        {image ? (
          <>
            <img {...props(image)} alt={alt} loading="lazy" />
            {hoverImage && showHover && (
              // Opaque layer, so a see-through picture doesn't show the first one behind it
              <div
                aria-hidden="true"
                className={`absolute inset-0 isolate opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${IMAGE_BACKGROUND}`}
              >
                <img {...props(hoverImage)} alt="" />
              </div>
            )}
          </>
        ) : (
          // No photo uploaded yet
          <img
            src="/brand/logo-mark.png"
            alt=""
            loading="lazy"
            className="absolute inset-0 m-auto h-[62%] w-[62%] object-contain opacity-80 transition-transform duration-700 ease-glide group-hover:scale-105"
          />
        )}
      </div>
      {children}
    </div>
  );
};

// "from ₹220" when the matching variants differ in price
const Price = ({ item }) => (
  <p className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5">
    {item.minPrice !== item.maxPrice && <span className="text-xs text-ink-soft">from</span>}
    <span className="text-[1.0625rem] font-bold tracking-tight text-ink">{formatPrice(item.minPrice)}</span>
    {item.minPrice === item.maxPrice && item.defaultVariant.mrp > item.minPrice && (
      <s className="text-[0.8125rem] text-ink-soft">{formatPrice(item.defaultVariant.mrp)}</s>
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
  const photoRef = useRef(null);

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
  // What's in it: the saved size (wishlist), or every size on sale and the pack count
  const details = isWishlistMode
    ? [
        variant.contents || (variant.size && `Size ${variant.size}`),
        !variant.contents && variant.pieces && `${variant.pieces} pcs`,
      ]
    : [
        ...sizes.slice(0, MAX_SIZE_CHIPS),
        sizes.length > MAX_SIZE_CHIPS && `+${sizes.length - MAX_SIZE_CHIPS}`,
        !hasOptions && variant.pieces && `${variant.pieces} pcs`,
      ];
  const meta = details.filter(Boolean).join(" · ");

  // Hover / focus / touch prefetches the detail data so the page opens without waiting for the API
  const handleIntent = () => prefetchProduct(item._id);
  const intentProps = { onMouseEnter: handleIntent, onFocus: handleIntent, onTouchStart: handleIntent };
  const handlePointerEnter = (e) => {
    if (e.pointerType === "mouse" && !hasHovered) setHasHovered(true);
  };
  // Opening the product (not in a new tab): the photo travels to the product page
  const handleOpen = (e) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey) startPhotoMorph(photoRef.current);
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
      <Link
        to={detailPath}
        {...intentProps}
        onClick={handleOpen}
        aria-label={`Choose options for ${name}`}
        className={`${ACTION} ${PLUM}`}
      >
        Choose options
        <ArrowRight
          aria-hidden="true"
          className="hidden h-4 w-4 transition-transform duration-300 ease-glide group-hover:translate-x-1 sm:block"
        />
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
      className="surface surface-lift group relative flex h-full flex-col overflow-hidden rounded-card"
    >
      <ProductImage
        photoRef={photoRef}
        image={image}
        hoverImage={hoverImage}
        showHover={hasHovered}
        alt={name}
        className={isAvailable ? "" : "opacity-50 grayscale"}
      >
        {badge && (
          <span
            className={`${GLASS_PILL} left-2.5 top-2.5 max-w-[calc(100%-4rem)] truncate px-2.5 py-1 text-xs font-bold text-plum-800 sm:left-3 sm:top-3`}
          >
            {badge}
          </span>
        )}
        {/* Which combination to save is only known once the options are chosen */}
        {isWishlistMode ? (
          <WishlistHeartButton isWishlisted onClick={() => onRemove(item)} name={name} compact className={HEART_POSITION} />
        ) : (
          !hasOptions && (
            <WishlistButton productId={item._id} variantId={variant._id} name={name} compact className={HEART_POSITION} />
          )
        )}
      </ProductImage>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <h3 className="line-clamp-2 font-display text-base leading-snug text-ink sm:text-[1.1875rem]">
          {isAvailable ? (
            // Stretches over the whole card; the card's buttons sit above it (z-10)
            <Link
              to={detailPath}
              {...intentProps}
              onClick={handleOpen}
              className="transition-colors duration-300 after:absolute after:inset-0 after:rounded-card group-hover:text-brand-600 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-brand-500/40"
            >
              {name}
            </Link>
          ) : (
            <span className="text-ink-faint">{name}</span>
          )}
        </h3>
        {meta && <p className="mt-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-ink-soft">{meta}</p>}
        {isAvailable && <Price item={item} />}
        {isAvailable && !hasOptions && variant.stock > 0 && variant.stock <= LOW_STOCK_LIMIT && (
          <p className="mt-1 text-xs font-semibold text-rose-600">Only {variant.stock} left</p>
        )}
        <div className="mt-auto flex flex-col items-center gap-1 pt-4">
          {action}
          {isWishlistMode && (
            <button
              type="button"
              onClick={handleRemove}
              aria-label={`Remove ${name} from wishlist`}
              className={`relative z-10 inline-flex min-h-11 items-center gap-1.5 rounded-sm px-2 text-xs font-semibold text-ink-soft transition-colors hover:text-brand-500 sm:min-h-9 ${FOCUS_RING}`}
            >
              <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
          {!isWishlistMode && (
            <span
              aria-hidden="true"
              className="mt-1.5 hidden text-xs font-semibold text-ink-soft underline decoration-plum-800/20 underline-offset-4 transition-colors group-hover:text-brand-600 sm:inline"
            >
              View details
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default memo(ProductCard);
