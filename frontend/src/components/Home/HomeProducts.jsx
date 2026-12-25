import { useState } from "react";
import { ArrowRight } from "lucide-react";
import ContentLink from "../common/ContentLink";
import ProductCard from "../Products/ProductCard";
import ProductCardSkeleton from "../Products/ProductCardSkeleton";
import SectionError from "./SectionError";
import FadeIn from "../common/FadeIn";
import PillTabs from "../common/PillTabs";
import SectionHead from "../common/SectionHead";
import { useGetProductFilters, useGetProducts } from "../../hooks/Products/ProductHooks";
import { usePrefetchShop } from "../../hooks/Shop/ShopHooks";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_LG, BTN_PLUM, CONTAINER, CONTAINER_BLEED } from "../../constants/customerTheme";

const LIMIT = 8;
// Phones: two cards side by side, swipe for more; 2 / 4 per row from sm / lg
const ROW = `${CONTAINER_BLEED} mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-10 pt-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-12 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden`;
const ITEM = "w-[calc(50%-0.375rem)] shrink-0 snap-start sm:w-auto";

// Newest products, with the shop's own categories as quick filters
const HomeProducts = () => {
  const { eyebrow, title, text, button } = useContent(HOME, "products");
  const [tab, setTab] = useState("all");
  const filterOptions = useGetProductFilters().data?.data;
  const tabs = [
    { key: "all", label: "All", params: {} },
    ...(filterOptions?.categories || []).map(({ value, label }) => ({ key: value, label, params: { category: value } })),
    ...(filterOptions?.comboCount > 0 ? [{ key: "combo", label: "Combo Packs", params: { combo: true } }] : []),
  ];
  const params = (tabs.find(({ key }) => key === tab) || tabs[0]).params;
  const { data, isLoading, isError, isFetching, isPlaceholderData, refetch } = useGetProducts({
    ...params,
    limit: LIMIT,
    sort: "newest",
  });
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
          : items.map((item, index) => (
              <li key={`${item._id}-${item.defaultVariant._id}`} className={ITEM}>
                <FadeIn delay={(index % 4) * 0.08} className="h-full">
                  <ProductCard item={item} />
                </FadeIn>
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
            eyebrow={eyebrow}
            title={title}
            lead={text}
            className="max-w-xl"
          />
          {tabs.length > 2 && (
            <PillTabs
              label="Filter products"
              tabs={tabs}
              activeKey={tab}
              onSelect={setTab}
              className="min-w-0 self-start lg:self-end"
            />
          )}
        </div>

        {content}

        <div className="mt-10 flex justify-center lg:mt-12">
          <ContentLink
            to={button.link}
            onMouseEnter={() => prefetchShop()}
            onFocus={() => prefetchShop()}
            className={`${BTN_PLUM} ${BTN_LG}`}
          >
            {button.label}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </ContentLink>
        </div>
      </div>
    </section>
  );
};

export default HomeProducts;
