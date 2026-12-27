import Breadcrumb from "../Layout/Breadcrumb";
import { useContent } from "../../hooks/common/useContent";
import { SHOP } from "../../content/shop";
import { FOCUS_RING, SHELL } from "../../constants/customerTheme";

const PAD = "/brand/art/pad-cotton.webp";
// `size` must match the variant sizes in the catalogue. The pads are drawn to scale (L 280 mm, XL 320 mm, XXL 350 mm); each has the colour of its pack
const PICKS = [
  { size: "L", label: "L", note: "Normal flow", tint: "bg-tint-280", image: PAD, imageClass: "h-[5.6rem] sm:h-[9.2rem]" },
  { size: "XL", label: "XL", note: "Medium flow", tint: "bg-tint-320", image: PAD, imageClass: "h-[6.4rem] sm:h-[10.5rem]" },
  { size: "XXL", label: "XXL", note: "Heavy flow", tint: "bg-tint-350", image: PAD, imageClass: "h-[7rem] sm:h-[11.5rem]" },
  { combo: true, label: "40 pads", note: "Family pack", tint: "bg-iris-200", image: "/brand/shop/pack-family.webp", imageClass: "max-h-[7rem] w-[92%] sm:max-h-[11.5rem] sm:w-[86%]" },
];

const Pick = ({ label, note, tint, image, imageClass, isActive, onClick }) => (
  <button type="button" onClick={onClick} aria-pressed={isActive} className={`group flex h-full w-full flex-col justify-end rounded-[18px] text-center ${FOCUS_RING}`}>
    <span className="relative flex h-[7.5rem] items-end justify-center sm:h-[12.25rem]">
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 h-[62%] rounded-[18px] transition-shadow duration-300 ${tint} ${isActive ? "ring-2 ring-plum-800" : "group-hover:ring-2 group-hover:ring-plum-800/25"}`}
      />
      <img
        src={image}
        alt=""
        className={`relative mb-2 max-w-none object-contain drop-shadow-[0_10px_12px_rgba(42,22,87,0.22)] transition-transform duration-500 ease-glide group-hover:-translate-y-1.5 sm:mb-3 ${imageClass}`}
      />
    </span>
    <span className="mt-2.5 block font-display text-[0.9375rem] leading-tight text-ink sm:text-xl">{label}</span>
    <span className="block text-xs leading-snug text-ink-soft sm:mt-0.5 sm:text-sm">{note}</span>
  </button>
);

/**
 * Top of the shop: heading and four shortcuts (the three pad lengths, the family pack) that filter the products below.
 * A second click on the chosen one shows everything again. `options`: GET /filters; what isn't on sale is left out.
 */
const ShopHero = ({ filters, options, onChange }) => {
  const { title, text } = useContent(SHOP, "hero");
  const picks = options ? PICKS.filter(({ size, combo }) => (combo ? options.comboCount > 0 : options.sizes?.includes(size))) : PICKS;
  const isChosen = ({ size, combo }) => (combo ? filters.combo : !filters.combo && filters.sizes.length === 1 && filters.sizes[0] === size);

  const handlePick = (pick) => {
    const isOff = isChosen(pick);
    onChange({ category: "", combo: !isOff && Boolean(pick.combo), sizes: isOff || !pick.size ? [] : [pick.size] });
  };

  return (
    <section className="bg-[linear-gradient(rgba(251,217,234,0.6),rgba(252,249,255,0))]">
      <div className={`${SHELL} grid gap-8 pt-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-end lg:gap-14 lg:pt-10`}>
        <div className="lg:self-stretch">
          <div className="flex h-full flex-col">
            <Breadcrumb items={[{ label: "Shop" }]} className="text-ink-soft" />
            <div className="mt-6 lg:my-auto">
              <h1 className="break-words font-display text-[clamp(2.375rem,5vw,4.25rem)] leading-[1.02] text-ink">{title}</h1>
              <p className="mt-3 max-w-[42ch] text-pretty text-base leading-relaxed text-ink-soft lg:mt-4 lg:text-lg">{text}</p>
            </div>
          </div>
        </div>
        {picks.length > 0 && (
          <ul aria-label="Choose by size" className="grid auto-cols-fr grid-flow-col gap-2.5 sm:gap-4">
            {picks.map((pick) => (
              <li key={pick.label}>
                <Pick {...pick} isActive={isChosen(pick)} onClick={() => handlePick(pick)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default ShopHero;
