import { Link } from "react-router-dom";
import { ArrowRight, Droplet } from "lucide-react";
import ContentIcon from "../common/ContentIcon";
import { useGetProducts } from "../../hooks/Products/ProductHooks";
import { usePageContent } from "../../hooks/common/useContent";
import { SHOP } from "../../content/shop";
import { productDetailPath } from "../../constants/frontendRoutes";
import { cloudinaryUrl } from "../../utils/cloudinary";
import { cleanName, formatPrice } from "../../utils/product";
import { FOCUS_RING, SHELL } from "../../constants/customerTheme";

const GUIDE_SIZE = 4;

// Same colours as the packs
const TINTS = { 280: "bg-tint-280", 320: "bg-tint-320", 350: "bg-tint-350" };

// 320 for a product sold as "320 mm" only, else null
const lengthOf = ({ sizes = [] }) => (sizes.length === 1 && Number(/^(\d+)\s*mm$/i.exec(sizes[0])?.[1])) || null;
const pathOf = (item) => productDetailPath(item._id, item.defaultVariant._id);

const PriceArrow = ({ price }) => (
  <span className="flex shrink-0 items-center gap-2 text-base font-bold text-ink">
    {formatPrice(price)}
    <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
  </span>
);

// One pad on the flow scale: more drops for a heavier flow. A row on phones, a card from sm up
const FlowCard = ({ item, level, levels }) => (
  <Link
    to={pathOf(item)}
    className={`group flex h-full items-center gap-4 rounded-[22px] p-5 sm:flex-col sm:items-stretch sm:gap-0 lg:p-6 ${TINTS[lengthOf(item)] || "bg-iris-100"} ${FOCUS_RING}`}
  >
    <span aria-hidden="true" className="flex w-[4.5rem] shrink-0 sm:-ml-2 sm:w-auto">
      {Array.from({ length: levels }, (_, index) => (
        <Droplet
          key={index}
          strokeWidth={0}
          className={`h-6 w-6 fill-current transition-transform duration-500 ease-glide sm:h-11 sm:w-11 lg:h-12 lg:w-12 ${index < level ? "text-brand-600 group-hover:-translate-y-1" : "text-white/65"}`}
        />
      ))}
    </span>
    <span className="min-w-0 flex-1 sm:mt-14 lg:mt-20">
      <span className="block font-display text-xl leading-tight text-ink lg:text-2xl">{cleanName(item.name)}</span>
      <span className="mt-1 block text-sm text-ink/75 lg:text-[0.9375rem]">{lengthOf(item)} mm</span>
    </span>
    <span className="sm:mt-5">
      <PriceArrow price={item.minPrice} />
    </span>
  </Link>
);

// A pack with several lengths, for whoever can't choose
const PackRow = ({ item }) => {
  const image = item.defaultVariant.images?.[0];
  return (
    <Link to={pathOf(item)} className={`group flex items-center gap-4 rounded-[22px] bg-white p-3 pr-5 sm:gap-6 lg:pr-6 ${FOCUS_RING}`}>
      {image && <img src={cloudinaryUrl(image, 400)} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-[14px] bg-iris-100 object-cover sm:h-24 sm:w-28" />}
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl leading-tight text-ink lg:text-2xl">{cleanName(item.name)}</span>
        {item.sizes?.length > 0 && <span className="mt-1 block text-sm text-ink-soft lg:text-[0.9375rem]">{item.sizes.join(", ")}</span>}
      </span>
      <PriceArrow price={item.minPrice} />
    </Link>
  );
};

// Below the product grid: "which one is right for you" by flow, benefits, closing call to action
const ShopGuide = ({ onFindProducts }) => {
  const { guide, benefits, closing } = usePageContent(SHOP);
  const { data } = useGetProducts({ category: "sanitary_pads", limit: GUIDE_SIZE, sort: "price_asc" });
  const items = data?.data || [];
  // Pads sold in one length go on the flow scale, shortest first; packs with several lengths go below it
  const pads = items.filter((item) => lengthOf(item)).sort((a, b) => lengthOf(a) - lengthOf(b));
  const others = items.filter((item) => !lengthOf(item));

  return (
    <>
      {guide.visible && items.length > 1 && (
        <section aria-labelledby="shop-guide-title" className="bg-lavender py-14 lg:py-20">
          <div className={`${SHELL} grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] lg:items-center lg:gap-16`}>
            <div>
              <h2 id="shop-guide-title" className="font-display text-[clamp(2rem,3.8vw,3.25rem)] leading-[1.05] text-ink">
                {guide.title}
              </h2>
              <p className="mt-4 max-w-[38ch] text-pretty text-base leading-relaxed text-ink-soft lg:text-lg">{guide.text}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-3 sm:gap-4">
              {pads.map((item, index) => (
                <li key={item._id}>
                  <FlowCard item={item} level={index + 1} levels={pads.length} />
                </li>
              ))}
              {others.map((item) => (
                <li key={item._id} className="sm:col-span-3">
                  <PackRow item={item} />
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
