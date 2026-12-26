import { useState } from "react";
import { ArrowRight, Droplet } from "lucide-react";
import { Link } from "react-router-dom";
import { productDetailPath } from "../../constants/frontendRoutes";
import { BTN_LG, BTN_PLUM, FOCUS_RING, SHELL } from "../../constants/customerTheme";
import { cloudinaryUrl } from "../../utils/cloudinary";
import { cleanName, formatPrice } from "../../utils/product";

// Panel colour and cut-out pictures per pad length; the pad is drawn to scale beside its pack
const LOOKS = {
  280: { panel: "bg-tint-280", pack: "/brand/shop/pack-normal.webp", pad: "h-[72%]" },
  320: { panel: "bg-tint-320", pack: "/brand/shop/pack-medium.webp", pad: "h-[82%]" },
  350: { panel: "bg-tint-350", pack: "/brand/shop/pack-heavy.webp", pad: "h-[90%]" },
};
const PACK_LOOK = { panel: "bg-iris-200", pack: "/brand/shop/pack-family.webp" };

// 320 for a product sold as "320 mm" only, else null
const lengthOf = ({ sizes = [] }) => (sizes.length === 1 && Number(/^(\d+)\s*mm$/i.exec(sizes[0])?.[1])) || null;

const toChoice = (item) => {
  const length = lengthOf(item);
  // A length or pack we have no cut-out picture of shows its own product photo
  const look = LOOKS[length] || (item.isCombo ? PACK_LOOK : { panel: "bg-iris-200" });
  return { item, length, look, name: cleanName(item.name), detail: length ? `${length} mm` : (item.sizes || []).join(", ") };
};

const Drops = ({ level, levels }) => (
  <span aria-hidden="true" className="flex">
    {Array.from({ length: levels }, (_, index) => (
      <Droplet key={index} strokeWidth={0} className={`-mx-0.5 h-5 w-5 fill-current sm:h-6 sm:w-6 ${index < level ? "text-brand-600" : "text-plum-800/15"}`} />
    ))}
  </span>
);

const Picture = ({ item, look, isShown }) => (
  <div aria-hidden={!isShown} className={`absolute inset-0 transition-[opacity,transform] duration-500 ease-glide ${isShown ? "opacity-100" : "translate-y-4 opacity-0"}`}>
    {look.pad && (
      <img src="/brand/art/pad-cotton.webp" alt="" className={`absolute bottom-[8%] left-[2%] w-auto -rotate-12 drop-shadow-[0_18px_20px_rgba(42,22,87,0.2)] lg:left-[4%] ${look.pad}`} />
    )}
    {look.pack ? (
      <img
        src={look.pack}
        alt=""
        className={`absolute bottom-[8%] drop-shadow-[0_24px_24px_rgba(42,22,87,0.3)] ${look.pad ? "right-[2%] w-[68%]" : "inset-x-0 mx-auto w-[86%]"}`}
      />
    ) : (
      <img src={cloudinaryUrl(item.defaultVariant.images?.[0], 800)} alt="" className="absolute inset-0 m-auto h-[88%] rounded-[22px] object-contain" />
    )}
  </div>
);

/** "Still deciding?": choose a flow and see the pack for it. Pads by length (more drops = heavier), then packs of several lengths. */
const FlowPicker = ({ title, text, items }) => {
  const choices = items.map(toChoice).sort((a, b) => (a.length || Infinity) - (b.length || Infinity));
  const levels = choices.filter(({ length }) => length).length;
  const [chosen, setChosen] = useState(Math.max(0, Math.ceil(levels / 2) - 1));
  const current = choices[Math.min(chosen, choices.length - 1)];

  return (
    <section aria-labelledby="shop-guide-title" className={`${SHELL} py-6 lg:py-10`}>
      <div className={`grid overflow-hidden rounded-[28px] transition-colors duration-700 lg:grid-cols-2 lg:rounded-[32px] ${current.look.panel}`}>
        <div className="p-6 sm:p-10 lg:py-14 lg:pl-14 lg:pr-4">
          <h2 id="shop-guide-title" className="font-display text-[clamp(2.125rem,4.4vw,3.75rem)] leading-[1.03] text-ink">
            {title}
          </h2>
          <p className="mt-4 max-w-[42ch] text-pretty text-base leading-relaxed text-ink/80 lg:text-lg">{text}</p>
          <div role="group" aria-labelledby="shop-guide-title" className="mt-7 grid grid-cols-2 gap-2.5 sm:gap-3 lg:mt-10 lg:max-w-xl">
            {choices.map(({ item, length, name, detail }, index) => {
              const isChosen = choices[index] === current;
              return (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => setChosen(index)}
                  aria-pressed={isChosen}
                  className={`flex flex-col items-start rounded-[18px] p-4 text-left transition-colors duration-300 sm:p-5 ${FOCUS_RING} ${isChosen ? "bg-white" : "bg-white/40 hover:bg-white/65"}`}
                >
                  <span className="flex h-6 items-center">
                    {length ? <Drops level={index + 1} levels={levels} /> : <img src={PACK_LOOK.pack} alt="" className="h-6 w-auto" />}
                  </span>
                  <span className="mt-3 font-display text-lg leading-tight text-ink sm:text-xl">{name}</span>
                  <span className="mt-0.5 text-sm text-ink/75">{detail}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col px-6 pb-7 sm:px-10 sm:pb-10 lg:px-12 lg:pb-12 lg:pt-10">
          <div className="relative mx-auto min-h-[15rem] w-full max-w-[36rem] flex-1 sm:min-h-[22rem]">
            <span aria-hidden="true" className="absolute left-1/2 top-1/2 aspect-square h-[96%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/35" />
            {choices.map(({ item, look }) => (
              <Picture key={item._id} item={item} look={look} isShown={item === current.item} />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <p aria-live="polite">
              <span className="block text-[0.9375rem] font-semibold text-ink">{current.name}</span>
              <span className="block font-display text-[2rem] leading-tight text-ink">{formatPrice(current.item.minPrice)}</span>
            </p>
            <Link to={productDetailPath(current.item._id, current.item.defaultVariant._id)} className={`${BTN_PLUM} ${BTN_LG}`}>
              See this pack
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FlowPicker;
