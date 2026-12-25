import { useId, useRef, useState } from "react";
import Reveal from "../Home/Reveal";
import { PRODUCT_FEATURES, PRODUCT_HIGHLIGHTS } from "../../constants/productHighlights";
import { BRAND_GRADIENT, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { CATEGORY_LABELS, categoryOf, cleanName, formatPrice, isPadProduct } from "../../utils/product";

// Features and the size table describe pads, so other products (razors) only get the other two
const TABS = [
  { id: "description", label: "Description" },
  { id: "features", label: "Features", padsOnly: true },
  { id: "specs", label: "Size & Specifications", padsOnly: true },
  { id: "care", label: "How to Use" },
];

const PAD_STEPS = [
  {
    title: "Prepare",
    text: "Wash your hands thoroughly and remove the Care N Safe sanitary pad from its individual wrapper.",
  },
  {
    title: "Position",
    text: "Peel off the protective backing strip and firmly place the adhesive side onto the centre of your underwear. Secure the wings around the sides for a comfortable fit.",
  },
  {
    title: "Extended Protection",
    text: "Enjoy up to 12 hours of protection with Care N Safe's high-absorption technology, depending on your menstrual flow. Change sooner if the pad becomes saturated or uncomfortable.",
  },
  {
    title: "Easy Disposal",
    text: "Tear open the used pad and separate the absorbent gel. Dispose of each component according to its approved disposal method.",
  },
];

const PAD_CARE_TIPS = ["Store in a cool, dry place away from direct sunlight.", "Keep the pack closed between uses."];

const RAZOR_STEPS = [
  { text: "Wash the area with warm water to soften the hair, then apply soap or shaving gel." },
  { text: "Shave with light, gentle strokes in the direction of hair growth. Don't press hard." },
  { text: "Rinse the blade with water after every few strokes." },
  { text: "Wash and pat your skin dry, and feel the softness." },
  { text: "Wash the razor, let it dry and use it again. Replace it when the blade feels dull or pulls." },
];

const RAZOR_CARE_TIPS = [
  "Rinse well and dry after every use.",
  "Keep it in a dry place, away from children.",
  "For one person only. Don't share your razor.",
  "Don't use on cut or irritated skin.",
];

const Description = ({ product }) => (
  <div className="max-w-[760px]">
    <p className="whitespace-pre-line text-[14.5px] leading-relaxed text-ink-soft">{product.description}</p>
    {isPadProduct(product) && (
      <ul className="mt-5 flex flex-wrap gap-2">
        {PRODUCT_HIGHLIGHTS.map((label) => (
          <li key={label} className="rounded-full bg-brand-50 px-3 py-1 text-[12px] font-semibold text-brand-600">
            {label}
          </li>
        ))}
      </ul>
    )}
  </div>
);

const Features = () => (
  <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {PRODUCT_FEATURES.map(({ icon: Icon, title, text }) => (
      <li key={title} className="flex gap-3 rounded-2xl border border-line bg-cream p-4">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <Icon size={19} aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-[14px] font-semibold text-ink">{title}</h3>
          <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-soft">{text}</p>
        </div>
      </li>
    ))}
  </ul>
);

const Specifications = ({ product, selectedId }) => {
  const hasOptions = product.options?.length > 0;
  return (
  <div className="space-y-5">
    <dl className="grid gap-3 sm:grid-cols-2 lg:max-w-[560px]">
      <div className="rounded-xl bg-cream px-4 py-3">
        <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-faint">Category</dt>
        <dd className="mt-0.5 text-[14px] font-semibold text-ink">{CATEGORY_LABELS[categoryOf(product)]}</dd>
      </div>
      <div className="rounded-xl bg-cream px-4 py-3">
        <dt className="text-[11px] font-bold uppercase tracking-wider text-ink-faint">Available sizes</dt>
        <dd className="mt-0.5 text-[14px] font-semibold text-ink">
          {hasOptions
            ? [...new Set(product.variants.flatMap((variant) => variant.size.split("/")))].filter(Boolean).join(", ") || "One size"
            : product.variants.map((variant) => variant.size).join(", ")}
        </dd>
      </div>
    </dl>

    <div className="overflow-x-auto rounded-2xl border border-line">
      <table className="w-full min-w-[480px] text-left text-[13.5px]">
        <caption className="sr-only">Sizes and prices</caption>
        <thead className="bg-cream/80 text-[12px] font-bold uppercase tracking-wider text-ink-soft">
          <tr>
            <th scope="col" className="px-4 py-3">Variant</th>
            <th scope="col" className="px-4 py-3">{hasOptions ? "What's inside" : "Size"}</th>
            <th scope="col" className="px-4 py-3">Price</th>
            <th scope="col" className="px-4 py-3">Availability</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {product.variants.map((variant) => {
            const isSelected = variant._id === selectedId;
            return (
              <tr key={variant._id} aria-current={isSelected ? "true" : undefined} className={isSelected ? "bg-brand-50" : "bg-white"}>
                <th scope="row" className="px-4 py-3 font-semibold text-ink">
                  {variant.optionValues?.join(" · ") || cleanName(variant.name)}
                  {isSelected && (
                    <span className="ml-2 rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Selected
                    </span>
                  )}
                </th>
                <td className="px-4 py-3 text-ink-soft">{variant.contents || variant.size}</td>
                <td className="px-4 py-3 font-semibold text-ink">{formatPrice(variant.price)}</td>
                <td className="px-4 py-3">
                  {variant.stock > 0 ? (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-semibold text-emerald-700">In stock</span>
                  ) : (
                    <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[12px] font-semibold text-rose-600">Out of stock</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
  );
};

const HowToUse = ({ heading, steps, tips }) => (
  <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    <div>
      <h2 className="mb-4 text-[16px] font-semibold text-ink">{heading}</h2>
      <ol className="space-y-4">
        {steps.map(({ title, text }, i) => (
          <li key={text} className="flex gap-3">
            <span className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white ${BRAND_GRADIENT}`}>
              {i + 1}
            </span>
            <div className="pt-0.5 text-[14px] leading-relaxed text-ink-soft">
              {title && <h3 className="font-semibold text-ink">{title}</h3>}
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
    <div className="rounded-2xl bg-brand-50 p-5">
      <h3 className="text-[14px] font-semibold text-ink">Storage & care</h3>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-ink-soft marker:text-brand-500">
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </div>
  </div>
);

// ARIA tabs: arrow keys / Home / End move between tabs
const ProductDetailTabs = ({ product, selectedId }) => {
  const baseId = useId();
  const isPad = isPadProduct(product);
  const tabs = TABS.filter((tab) => isPad || !tab.padsOnly);
  const [selectedTab, setActiveTab] = useState(TABS[0].id);
  // Going from a pad to a razor can leave a tab selected that the razor doesn't have
  const activeTab = tabs.some((tab) => tab.id === selectedTab) ? selectedTab : tabs[0].id;
  const tabRefs = useRef([]);

  const handleKeyDown = (e, i) => {
    const targets = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in targets)) return;
    e.preventDefault();
    const next = (targets[e.key] + tabs.length) % tabs.length;
    setActiveTab(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  const panels = {
    description: <Description product={product} />,
    features: <Features />,
    specs: <Specifications product={product} selectedId={selectedId} />,
    care: isPad ? (
      <HowToUse heading="How to Use Care N Safe" steps={PAD_STEPS} tips={PAD_CARE_TIPS} />
    ) : (
      <HowToUse heading="How to Use Care N Safe Razor" steps={RAZOR_STEPS} tips={RAZOR_CARE_TIPS} />
    ),
  };

  return (
    <Reveal aria-label="Product details" className="border-y border-line/70 bg-white">
      <div className={`${CONTAINER} py-12 md:py-16`}>
        <div
          role="tablist"
          aria-label="Product details"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map(({ id, label }, i) => {
            const isActive = id === activeTab;
            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${id}`}
                aria-selected={isActive}
                aria-controls={`${baseId}-panel-${id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(id)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                className={`inline-flex h-10 flex-shrink-0 items-center rounded-full px-5 text-[13px] font-semibold whitespace-nowrap transition-all ${FOCUS_RING} ${
                  isActive
                    ? `${BRAND_GRADIENT} text-white shadow-[0_4px_14px_rgba(154,109,232,0.25)]`
                    : "border border-line bg-white text-ink-soft hover:border-brand-200 hover:text-brand-600"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`${baseId}-panel-${activeTab}`}
          aria-labelledby={`${baseId}-tab-${activeTab}`}
          tabIndex={0}
          className={`mt-6 rounded-3xl border border-line bg-white p-5 sm:p-8 ${FOCUS_RING}`}
        >
          {panels[activeTab]}
        </div>
      </div>
    </Reveal>
  );
};

export default ProductDetailTabs;
