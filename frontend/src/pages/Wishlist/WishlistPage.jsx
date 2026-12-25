import { useCallback, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { m } from "framer-motion";
import toast from "react-hot-toast";
import { HeartOff } from "lucide-react";
import StorePage from "../../components/Layout/StorePage";
import EmptyCard from "../../components/common/EmptyCard";
import ProductCard from "../../components/Products/ProductCard";
import ProductCardSkeleton from "../../components/Products/ProductCardSkeleton";
import SectionError from "../../components/Home/SectionError";
import ShopPagination from "../../components/Shop/ShopPagination";
import { useAddToWishlist, useGetWishlist, useRemoveFromWishlist } from "../../hooks/Wishlist/WishlistHooks";
import { SITE } from "../../content/site";
import { useContent } from "../../hooks/common/useContent";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { CONTAINER } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const PAGE_SIZE = 12;
const SKELETON_COUNT = 4;
const UNDO_DURATION = 5000;
const GRID = "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4";

// Message for the dark AppToast body
const UndoToast = ({ onUndo }) => (
  <span className="flex items-center justify-between gap-3">
    <span>Removed from your wishlist</span>
    <button
      type="button"
      onClick={onUndo}
      className="inline-flex h-9 flex-shrink-0 items-center rounded-btn bg-brand-50 px-3.5 text-[13px] font-semibold text-brand-600 hover:bg-brand-100 hover:text-brand-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30"
    >
      Undo
    </button>
  </span>
);

const WishlistPage = () => {
  const empty = useContent(SITE, "emptyWishlist");
  const gridTopRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);

  const { data, isLoading, isError, isFetching, isPlaceholderData, refetch } = useGetWishlist(page, PAGE_SIZE);
  const { mutateAsync: removeItem } = useRemoveFromWishlist();
  const { mutate: addItem } = useAddToWishlist();

  const items = data?.data || [];
  const total = data?.pagination?.total || 0;
  const totalPages = data?.pagination?.totalPages || 0;

  // The page number lives in ?page= so refresh and back keep it (page 1 stays out of the URL)
  const goToPage = useCallback(
    (nextPage, { replace = false } = {}) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextPage > 1) next.set("page", String(nextPage));
          else next.delete("page");
          return next;
        },
        { replace }
      );
    },
    [setSearchParams]
  );

  usePageTitle("My Wishlist");

  // Past the last page (a stale link, or the last item on this page was removed) → last page
  useEffect(() => {
    if (data && !isPlaceholderData && page > 1 && page > totalPages) {
      goToPage(totalPages, { replace: true });
    }
  }, [data, isPlaceholderData, page, totalPages, goToPage]);

  // Optimistic (the card disappears at once); the toast offers Undo, which saves it again
  const handleRemove = useCallback(
    (item) => {
      removeItem({ itemId: item.wishlistItemId, productId: item._id, variantId: item.defaultVariant._id })
        .then(() => {
          if (item.isAvailable === false) {
            toast.success("Removed from your wishlist", { id: `wishlist-removed-${item.wishlistItemId}` });
            return;
          }
          toast(
            (t) => (
              <UndoToast
                onUndo={() => {
                  toast.dismiss(t.id);
                  addItem({ productId: item._id, variantId: item.defaultVariant._id });
                }}
              />
            ),
            {
              id: `wishlist-removed-${item.wishlistItemId}`,
              duration: UNDO_DURATION,
              icon: <HeartOff size={18} aria-hidden="true" />,
            }
          );
        })
        // Already rolled back and reported by the mutation hook
        .catch(() => {});
    },
    [removeItem, addItem]
  );

  const handlePageChange = (nextPage) => {
    goToPage(nextPage);
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  let content;
  if (isLoading) {
    content = (
      <div className={GRID} aria-busy="true">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  } else if (isError) {
    content = <SectionError message="We couldn't load your wishlist." onRetry={refetch} isRetrying={isFetching} />;
  } else if (total === 0) {
    content = (
      <EmptyCard
        art={empty.image}
        title={empty.title}
        text={empty.text}
        to={FRONTEND_ROUTES.SHOP}
        actionLabel={empty.button}
      />
    );
  } else {
    content = (
      <>
        <ul className={`${GRID} transition-opacity duration-200 ${isPlaceholderData ? "opacity-60" : "opacity-100"}`}>
          {items.map((item, index) => (
            <li key={item.wishlistItemId} style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }} className="animate-rise">
              <ProductCard item={item} mode="wishlist" onRemove={handleRemove} />
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <ShopPagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
        </div>
      </>
    );
  }

  return (
    <StorePage>
      <m.section
        aria-labelledby="wishlist-title"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className={`${CONTAINER} py-14 sm:py-20`}
      >
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h1 id="wishlist-title" className="font-display text-4xl text-ink sm:text-5xl">
            Your wishlist
          </h1>
          {total > 0 && (
            <p className="text-sm text-ink-soft" aria-live="polite">
              {total} {total === 1 ? "item" : "items"}
            </p>
          )}
        </div>
        <div ref={gridTopRef} className="mt-10 scroll-mt-28">
          {content}
        </div>
      </m.section>
    </StorePage>
  );
};

export default WishlistPage;
