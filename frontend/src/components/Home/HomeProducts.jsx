import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ProductCard from "../Products/ProductCard";
import ProductCardSkeleton from "../Products/ProductCardSkeleton";
import SectionError from "./SectionError";
import SectionHead from "../common/SectionHead";
import { useGetProductFilters, useGetProducts } from "../../hooks/Products/ProductHooks";
import { usePrefetchShop } from "../../hooks/Shop/ShopHooks";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_LG, BTN_PLUM, CONTAINER, CONTAINER_BLEED, FOCUS_RING } from "../../constants/customerTheme";

const LIMIT = 8;
// Snap row on phones, 2 / 4 per row from sm / lg
const ROW = `${CONTAINER_BLEED} mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-12 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden`;
const ITEM = "w-[78%] shrink-0 snap-center sm:w-auto";

// Newest products, with the shop's own categories as quick filters
const HomeProducts = () => {
  const [tab, setTab] = useState("all");
  const filterOptions = useGetProductFilters().data?.data;
  const tabs = [
    { key: "all", label: "All", params: {} },
    ...(filterOptions?.categories || []).map(({ value, label }) => ({ key: value, label, params: { category: value } })),
    ...(filterOptions?.comboCount > 0 ? [{ key: "combo", label: "Combo Packs", params: { combo: true } }] : []),
  ];
  const params = (tabs.find(({ key }) => key === tab) || tabs[0]).params;
  const { data, isLoading, isError, isFetching, isPlaceholderData, refetch } = useGetProducts({ ...params, limit: LIMIT, sort: "newest" });
  const items = data?.data || [];
  const prefetchShop = usePrefetchShop();

  let content;
  if (isError) {
    content = (
      <div className="mt-10">
        <SectionError onRetry={refetch} isRetrying={isFetching} />
      </div>
    );
  } else if (!isLoading && items.length === 0) {
    content = (
      <p className="mt-10 rounded-card border border-dashed border-line px-6 py-14 text-center text-ink-soft">
        New packs are on their way. Check back soon.
      </p>
    );
  } else {
    content = (
      <ul aria-busy={isLoading} className={`${ROW} transition-opacity duration-200 ${isPlaceholderData ? "opacity-60" : ""}`}>
        {isLoading
          ? Array.from({ length: 4 }, (_, i) => (
              <li key={i} className={ITEM}>
                <ProductCardSkeleton />
              </li>
            ))
          : items.map((item) => (
              <li key={`${item._id}-${item.defaultVariant._id}`} className={ITEM}>
                <ProductCard item={item} />
              </li>
            ))}
      </ul>
    );
  }

  return (
    <section id="products" aria-labelledby="products-title" className="relative overflow-hidden bg-white py-16 lg:py-20">
      <div className={CONTAINER}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <SectionHead
            id="products-title"
            number="03"
            eyebrow="Find your comfort"
            title="Protection designed around you."
            lead="Different days. Different needs. One commitment to her comfort."
            className="max-w-xl"
          />
          {tabs.length > 2 && (
            <div role="group" aria-label="Filter products" className="flex shrink-0 flex-wrap items-center gap-2">
              {tabs.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  aria-pressed={tab === key}
                  className={`h-11 rounded-full px-4 text-[0.8125rem] font-semibold transition-all duration-200 sm:h-9 ${FOCUS_RING} ${
                    tab === key
                      ? "bg-brand-gradient text-white shadow-[0_6px_18px_-10px_rgba(233,79,155,0.8)]"
                      : "border border-line text-ink-soft hover:border-brand-200 hover:text-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>

        {content}

        <div className="mt-10 flex justify-center lg:mt-12">
          <Link
            to={FRONTEND_ROUTES.SHOP}
            onMouseEnter={() => prefetchShop()}
            onFocus={() => prefetchShop()}
            className={`${BTN_PLUM} ${BTN_LG}`}
          >
            View all products
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeProducts;
