import { ArrowUp } from "lucide-react";
import BenefitTile from "./BenefitTile";
import FlowPicker from "./FlowPicker";
import { useGetProducts } from "../../hooks/Products/ProductHooks";
import { usePageContent } from "../../hooks/common/useContent";
import { SHOP } from "../../content/shop";
import { BTN_LG, BTN_PLUM, SHELL } from "../../constants/customerTheme";

const GUIDE_SIZE = 4;

// Below the product grid: "which one is right for you" by flow, benefits, closing call to action
const ShopGuide = ({ onFindProducts }) => {
  const { guide, benefits, closing } = usePageContent(SHOP);
  const { data } = useGetProducts({ category: "sanitary_pads", limit: GUIDE_SIZE, sort: "price_asc" });
  const items = data?.data || [];

  return (
    <>
      {guide.visible && items.length > 1 && <FlowPicker title={guide.title} text={guide.text} items={items} />}

      <section aria-label="Good to know" className={`${SHELL} grid gap-4 pb-16 lg:gap-5 lg:pb-24 ${benefits.visible ? "lg:grid-cols-2" : ""}`}>
        {benefits.visible && (
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
            {benefits.items.map((item, index) => (
              <BenefitTile key={index} index={index} {...item} />
            ))}
          </ul>
        )}

        <div className="flex flex-col overflow-hidden rounded-[28px] bg-linear-to-b from-lavender to-iris-200 px-6 pt-8 sm:px-10 sm:pt-10 lg:rounded-[32px] lg:px-12 lg:pt-12">
          <h2 className="max-w-[14ch] text-balance font-display text-[clamp(2rem,3.8vw,3.25rem)] leading-[1.05] text-ink">{closing.title}</h2>
          <button type="button" onClick={onFindProducts} className={`${BTN_PLUM} ${BTN_LG} mt-6 self-start`}>
            {closing.button}
            <ArrowUp aria-hidden="true" className="h-4 w-4" />
          </button>
          <img
            src="/brand/shop/range.webp"
            alt=""
            loading="lazy"
            className="mx-auto mt-auto w-full max-w-[34rem] pb-7 pt-8 drop-shadow-[0_22px_22px_rgba(42,22,87,0.28)] lg:pb-9"
          />
        </div>
      </section>
    </>
  );
};

export default ShopGuide;
