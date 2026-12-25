import { useCallback, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { m } from "framer-motion";
import Breadcrumb from "../../components/Layout/Breadcrumb";
import StorePage from "../../components/Layout/StorePage";
import SectionError from "../../components/Home/SectionError";
import ProductGallery from "../../components/ProductDetail/ProductGallery";
import ProductInfo from "../../components/ProductDetail/ProductInfo";
import ProductDetailTabs from "../../components/ProductDetail/ProductDetailTabs";
import SimilarProducts from "../../components/ProductDetail/SimilarProducts";
import StickyPurchaseBar from "../../components/ProductDetail/StickyPurchaseBar";
import ProductDetailSkeleton from "../../components/ProductDetail/ProductDetailSkeleton";
import ProductNotFound from "../../components/ProductDetail/ProductNotFound";
import { useGetProductById } from "../../hooks/Products/ProductHooks";
import { useCartActions } from "../../hooks/Cart/CartHooks";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { SHELL } from "../../constants/customerTheme";
import { MAX_ORDER_QUANTITY, cleanName, isPadProduct, productTitle } from "../../utils/product";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const NOT_FOUND_STATUSES = [400, 404];

// First in-stock variant, else the first one
const getDefaultVariant = (variants) => variants.find((variant) => variant.stock > 0) || variants[0];

const ProductDetailPage = () => {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, isLoading, isError, error, isFetching, refetch } = useGetProductById(id);
  const { addToCart, buyNow, isPending } = useCartActions();
  const [quantity, setQuantity] = useState(1);
  const [showStickyBar, setShowStickyBar] = useState(false);

  // New product (e.g. a similar-product click) → quantity back to 1 (state adjusted during render, no effect needed)
  const [lastId, setLastId] = useState(id);
  if (id !== lastId) {
    setLastId(id);
    setQuantity(1);
  }

  const product = data?.data;
  const productName = product ? cleanName(product.name) : "";
  const variants = product?.variants || [];
  const allImages = useMemo(() => (product?.variants || []).flatMap((v) => v.images), [product]);
  // Selected variant lives in ?variant= so refresh/share keeps it; unknown ids fall back to the default
  const variant = variants.find((v) => v._id === searchParams.get("variant")) || getDefaultVariant(variants);
  const maxQuantity = variant ? Math.max(1, Math.min(variant.stock, MAX_ORDER_QUANTITY)) : 1;
  const safeQuantity = Math.min(quantity, maxQuantity);

  usePageTitle(productName || "Product");

  // Sticky bar shows once the main purchase buttons have scrolled up out of view
  const actionsRef = useCallback((node) => {
    if (!node) return undefined;
    // The margin counts "still below the screen" as in view, so a fast jump past the buttons is noticed too
    const observer = new IntersectionObserver(([entry]) => setShowStickyBar(!entry.isIntersecting), {
      rootMargin: "0px 0px 100000px 0px",
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      setShowStickyBar(false);
    };
  }, []);

  const selectVariant = (variantId) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set("variant", variantId);
        return next;
      },
      { replace: true }
    );
    setQuantity(1);
  };

  const lineItem = () => ({ productId: product._id, variantId: variant._id, quantity: safeQuantity });
  const handleAddToCart = () => addToCart(lineItem());
  const handleBuyNow = () => buyNow(lineItem());

  const isLoaded = Boolean(product && variant);
  // Sold in option combinations: the title is the product, the choices are shown below it
  const title = isLoaded ? (product.options?.length > 0 ? productName : productTitle(product.name, variant.name)) : "";

  let content;
  if (isLoading) {
    content = (
      <div className={`${SHELL} pt-6 pb-16`}>
        <ProductDetailSkeleton />
      </div>
    );
  } else if (isLoaded) {
    content = (
      <>
        <div className={`${SHELL} pb-10 pt-5 sm:pb-14`}>
          <Breadcrumb items={[{ label: "Shop", to: FRONTEND_ROUTES.SHOP }, { label: productName }]} className="mb-6" />
          <m.section
            aria-label={title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="grid gap-8 lg:grid-cols-2 lg:gap-12"
          >
            <div className="mx-auto w-full max-w-[620px] lg:sticky lg:top-28 lg:self-start">
              <ProductGallery
                images={variant.images}
                name={cleanName(variant.name)}
                variantId={variant._id}
                preloadUrls={allImages}
              />
            </div>
            <ProductInfo
              product={product}
              variant={variant}
              title={title}
              quantity={safeQuantity}
              maxQuantity={maxQuantity}
              onQuantityChange={setQuantity}
              onSelectVariant={selectVariant}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
              isPending={isPending}
              actionsRef={actionsRef}
            />
          </m.section>
        </div>

        <ProductDetailTabs product={product} selectedId={variant._id} />
        <SimilarProducts productId={product._id} />
      </>
    );
  } else if (isError && !NOT_FOUND_STATUSES.includes(error?.response?.status)) {
    content = (
      <div className={`${SHELL} pt-10 pb-16`}>
        <SectionError message="We couldn't load this product." onRetry={refetch} isRetrying={isFetching} />
      </div>
    );
  } else {
    content = (
      <div className={`${SHELL} pt-10 pb-16`}>
        <ProductNotFound />
      </div>
    );
  }

  return (
    <StorePage>
      {content}
      {isLoaded && (
        <StickyPurchaseBar
          isVisible={showStickyBar}
          variant={variant}
          showSize={isPadProduct(product) || variants.length > 1}
          quantity={safeQuantity}
          isPending={isPending}
          onAddToCart={handleAddToCart}
          onBuyNow={handleBuyNow}
        />
      )}
    </StorePage>
  );
};

export default ProductDetailPage;
