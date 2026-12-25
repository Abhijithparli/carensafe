import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ContentIcon from "../common/ContentIcon";
import { useGetProducts } from "../../hooks/Products/ProductHooks";
import { usePageContent } from "../../hooks/common/useContent";
import { SHOP } from "../../content/shop";
import { productDetailPath } from "../../constants/frontendRoutes";
import { cleanName, formatPrice, productTitle } from "../../utils/product";
import { FOCUS_RING, SHELL } from "../../constants/customerTheme";

const GUIDE_SIZE = 4;

// Below the product grid: "which one is right for you" list, benefits, closing call to action
const ShopGuide = ({ onFindProducts }) => {
  const { guide, benefits, closing } = usePageContent(SHOP);
  const { data } = useGetProducts({ category: "sanitary_pads", limit: GUIDE_SIZE, sort: "price_asc" });
  const items = data?.data || [];

  return (
    <>
      {guide.visible && items.length > 1 && (
        <section aria-labelledby="shop-guide-title" className="border-y border-plum-800/7 bg-lavender/50 py-14 sm:py-16">
          <div className={SHELL}>
            <h2 id="shop-guide-title" className="max-w-lg font-display text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.1] text-ink">
              {guide.title}
            </h2>
            <p className="mt-3 max-w-md text-[0.9375rem] text-ink-soft">
              {guide.text}
            </p>
            <ul className="mt-9 divide-y divide-plum-800/7 border-t border-plum-800/7">
              {items.map((item) => (
                <li key={`${item._id}-${item.defaultVariant._id}`}>
                  <Link
                    to={productDetailPath(item._id, item.defaultVariant._id)}
                    className={`group flex flex-col gap-2 rounded-sm py-5 sm:flex-row sm:items-center sm:gap-8 ${FOCUS_RING}`}
                  >
                    <span className="shrink-0 text-xs font-bold uppercase tracking-[0.16em] text-brand-500 sm:w-56">
                      {item.sizes?.length ? `Size ${item.sizes.join(", ")}` : "Pads"}
                    </span>
                    <span className="min-w-0 flex-1 font-display text-xl text-ink transition-colors group-hover:text-brand-600">
                      {item.optionCount > 1 ? cleanName(item.name) : productTitle(item.name, item.defaultVariant.name)}
                    </span>
                    <span className="flex shrink-0 items-center gap-3 text-[0.9375rem] font-semibold text-ink">
                      {formatPrice(item.minPrice)}
                      <ArrowRight
                        aria-hidden="true"
                        className="h-4 w-4 text-ink-faint transition-transform duration-200 group-hover:translate-x-1 group-hover:text-brand-500"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {benefits.visible && (
      <section aria-label="Good to know" className="border-b border-plum-800/7 py-12 sm:py-14">
        <ul className={`${SHELL} grid gap-x-8 gap-y-9 sm:grid-cols-2 lg:grid-cols-4`}>
          {benefits.items.map(({ icon, title, text }, index) => (
            <li key={index} className="flex gap-3.5">
              <ContentIcon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
              <div>
                <p className="text-[0.9375rem] font-semibold leading-snug text-ink">{title}</p>
                <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-ink-soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      )}

      <section className="py-16 sm:py-20">
        <div className={`${SHELL} flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between`}>
          <h2 className="max-w-xl font-display text-[clamp(1.875rem,3.6vw,2.75rem)] leading-[1.1] text-ink">{closing.title}</h2>
          <button
            type="button"
            onClick={onFindProducts}
            className={`group inline-flex h-12 shrink-0 items-center gap-2 rounded-btn bg-plum-800 px-7 text-sm font-semibold text-cream transition-opacity hover:opacity-90 ${FOCUS_RING}`}
          >
            {closing.button}
            <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>
      </section>
    </>
  );
};

export default ShopGuide;
