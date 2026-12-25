import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import StorePage from "../../components/Layout/StorePage";
import PageHero from "../../components/Layout/PageHero";
import ProductCard from "../../components/Products/ProductCard";
import ProductCardSkeleton from "../../components/Products/ProductCardSkeleton";
import SectionError from "../../components/Home/SectionError";
import ShopToolbar from "../../components/Shop/ShopToolbar";
import CategoryTabs from "../../components/Shop/CategoryTabs";
import FilterDrawer from "../../components/Shop/FilterDrawer";
import ActiveFilters from "../../components/Shop/ActiveFilters";
import ShopPagination from "../../components/Shop/ShopPagination";
import ShopGuide from "../../components/Shop/ShopGuide";
import DeliveryOfferStrip from "../../components/common/DeliveryOfferStrip";
import { usePageContent } from "../../hooks/common/useContent";
import { SHOP } from "../../content/shop";
import { useGetProductFilters, useGetProducts, usePrefetchProducts } from "../../hooks/Products/ProductHooks";
import { useShopParams } from "../../hooks/Shop/ShopHooks";
import { BTN_MD, BTN_OUTLINE, SHELL } from "../../constants/customerTheme";
import { CATEGORY_LABELS } from "../../utils/product";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const SKELETON_COUNT = 8;
const GRID = "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4";

const EmptyState = ({ title, text, button, image, onClear }) => (
  <div className="flex flex-col items-center rounded-card surface px-6 py-12 text-center">
    <img src={image} alt="" width={720} height={720} className="h-36 w-44 object-contain" />
    <p className="mt-6 font-display text-2xl text-ink">{title}</p>
    <p className="mt-2 max-w-sm text-ink-soft">{text}</p>
    <button type="button" onClick={onClear} className={`${BTN_OUTLINE} ${BTN_MD} mt-7`}>
      {button}
    </button>
  </div>
);

const ShopPage = () => {
  const { hero, empty } = usePageContent(SHOP);
  const gridTopRef = useRef(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { filters, apiParams, updateFilters, clearFilters } = useShopParams();
  const { data, isLoading, isError, isFetching, isPlaceholderData, refetch } = useGetProducts(apiParams);
  const filtersQuery = useGetProductFilters();
  const prefetchProducts = usePrefetchProducts();

  const filterOptions = filtersQuery.data?.data;
  const items = data?.data || [];
  const pagination = data?.pagination;
  const total = pagination?.total || 0;
  const totalPages = pagination?.totalPages || 0;

  const categoryLabels = {
    ...CATEGORY_LABELS,
    ...Object.fromEntries((filterOptions?.categories || []).map(({ value, label }) => [value, label])),
  };
  const drawerFilterCount =
    filters.sizes.length + (filters.minPrice || filters.maxPrice ? 1 : 0) + (filters.combo ? 1 : 0) + (filters.inStock ? 1 : 0);

  usePageTitle("Shop");

  // Next page in the background so paging feels instant
  useEffect(() => {
    if (!isPlaceholderData && filters.page < totalPages) {
      prefetchProducts({ ...apiParams, page: filters.page + 1 });
    }
  }, [apiParams, filters.page, totalPages, isPlaceholderData, prefetchProducts]);

  // A stale link past the last page (e.g. ?page=9 after the catalogue shrank) → last page
  useEffect(() => {
    if (!isPlaceholderData && totalPages > 0 && filters.page > totalPages) {
      updateFilters({ page: totalPages }, { replace: true });
    }
  }, [filters.page, totalPages, isPlaceholderData, updateFilters]);

  const handleSearch = useCallback((term) => updateFilters({ search: term }, { replace: true }), [updateFilters]);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const scrollToGrid = () => gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  const handlePageChange = (page) => {
    updateFilters({ page });
    scrollToGrid();
  };

  let resultText = "Loading products…";
  if (pagination) resultText = total > 0 ? `${total} ${total === 1 ? "Product" : "Products"}` : "No products found";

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
    content = <SectionError onRetry={refetch} isRetrying={isFetching} />;
  } else if (items.length === 0) {
    content = <EmptyState {...empty} onClear={clearFilters} />;
  } else {
    content = (
      <>
        <ul className={`${GRID} transition-opacity duration-200 ${isPlaceholderData ? "opacity-60" : "opacity-100"}`}>
          {items.map((item, index) => (
            <li
              key={`${item._id}-${item.defaultVariant._id}`}
              style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
              className="animate-rise"
            >
              <ProductCard item={item} />
            </li>
          ))}
        </ul>
        <div className="mt-10">
          <ShopPagination page={filters.page} totalPages={totalPages} onPageChange={handlePageChange} />
        </div>
      </>
    );
  }

  return (
    <StorePage>
      <PageHero eyebrow={hero.eyebrow} title={hero.title} lead={hero.text} crumbs={[{ label: "Shop" }]} />

      <CategoryTabs options={filterOptions} category={filters.category} combo={filters.combo} onChange={updateFilters} />

      <section aria-label="Products" className={`${SHELL} space-y-5 pb-16 pt-6`}>
        <DeliveryOfferStrip />
        <ShopToolbar
          search={filters.search}
          onSearch={handleSearch}
          sort={filters.sort}
          onSortChange={(sort) => updateFilters({ sort })}
          resultText={resultText}
          isUpdating={isFetching && isPlaceholderData}
          activeFilterCount={drawerFilterCount}
          onOpenFilters={() => setIsDrawerOpen(true)}
        />
        <ActiveFilters filters={filters} categoryLabels={categoryLabels} onRemove={updateFilters} onClearAll={clearFilters} />
        <div ref={gridTopRef} className="scroll-mt-28 pt-2">
          {content}
        </div>
      </section>

      <ShopGuide onFindProducts={scrollToGrid} />

      <AnimatePresence>
        {isDrawerOpen && (
          <FilterDrawer
            key="filters"
            options={filterOptions}
            isLoading={filtersQuery.isLoading}
            filters={filters}
            onApply={updateFilters}
            onClose={closeDrawer}
          />
        )}
      </AnimatePresence>
    </StorePage>
  );
};

export default ShopPage;
