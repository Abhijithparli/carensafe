import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { PackageSearch } from "lucide-react";
import StorePage from "../../components/Layout/StorePage";
import Breadcrumb from "../../components/Layout/Breadcrumb";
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
import { useGetProductFilters, useGetProducts, usePrefetchProducts } from "../../hooks/Products/ProductHooks";
import { useShopParams } from "../../hooks/Shop/ShopHooks";
import { BTN_MD, BTN_OUTLINE, SHELL } from "../../constants/customerTheme";
import { CATEGORY_LABELS } from "../../utils/product";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const SKELETON_COUNT = 8;
const GRID = "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4";

const EmptyState = ({ onClear }) => (
  <div className="flex flex-col items-center rounded-card border border-line bg-white px-6 py-16 text-center">
    <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-brand-500">
      <PackageSearch aria-hidden="true" className="h-6 w-6" />
    </span>
    <p className="mt-6 font-display text-2xl text-ink">No products match your filters</p>
    <p className="mt-2 max-w-sm text-ink-soft">Try another size or price range, or clear the filters to see everything.</p>
    <button type="button" onClick={onClear} className={`${BTN_OUTLINE} ${BTN_MD} mt-7`}>
      Clear filters
    </button>
  </div>
);

const ShopPage = () => {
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
    content = <EmptyState onClear={clearFilters} />;
  } else {
    content = (
      <>
        <ul className={`${GRID} transition-opacity duration-200 ${isPlaceholderData ? "opacity-60" : "opacity-100"}`}>
          {items.map((item) => (
            <li key={`${item._id}-${item.defaultVariant._id}`}>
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
      <section className="relative overflow-hidden border-b border-plum-800/7 bg-shop-hero">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-brand-200/25 blur-3xl" />
        <div className={`${SHELL} relative flex min-h-[228px] flex-col justify-center py-11 sm:min-h-[248px] sm:py-12`}>
          <Breadcrumb items={[{ label: "Shop" }]} />
          <p className="eyebrow mt-5 text-ink-soft">Shop Care N Safe</p>
          <h1 className="mt-2.5 font-display text-[clamp(2rem,4.2vw,3.25rem)] leading-[1.05] text-ink">Protection made for her.</h1>
          <p className="mt-3 max-w-xl text-[0.9375rem] text-ink-soft sm:text-base">
            Find the comfort and protection that fits your everyday needs.
          </p>
        </div>
      </section>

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
        <div ref={gridTopRef} className="scroll-mt-24 pt-2">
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
