import { m } from "framer-motion";
import FadeIn from "../common/FadeIn";
import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { CONTAINER } from "../../constants/customerTheme";

// Where each layer shows on the lying pad (wide screens): labels stand above and below it in turn, their line runs down
// (or up) to the layer. `reach` = length of the line on smaller screens, where the pad stands beside the list.
const ABOVE = "xl:top-0 xl:h-[18.5rem] xl:justify-start";
const BELOW = "xl:bottom-0 xl:h-[18.5rem] xl:justify-start xl:pt-[11rem]";
const SPOTS = [
  { place: `${ABOVE} xl:left-[8%] xl:w-[21%]`, reach: "w-20 md:w-20" },
  { place: "xl:bottom-0 xl:h-[24.25rem] xl:justify-start xl:pt-[16.75rem] xl:left-[21.5%] xl:w-[18%]", reach: "w-[8.25rem] md:w-44", below: true },
  { place: `${ABOVE} xl:left-[31.5%] xl:w-[17.5%]`, reach: "w-20 md:w-28" },
  { place: `${BELOW} xl:left-[41%] xl:w-[17%]`, reach: "w-20 md:w-28", below: true },
  { place: `${ABOVE} xl:left-[50.5%] xl:w-[17%]`, reach: "w-20 md:w-28" },
  { place: `${BELOW} xl:left-[59.5%] xl:w-[17.5%]`, reach: "w-20 md:w-28", below: true },
  { place: `${ABOVE} xl:left-[69%] xl:w-[16%]`, reach: "w-20 md:w-28" },
  { place: `${BELOW} xl:left-[79%] xl:w-[21%]`, reach: "w-20 md:w-28", below: true },
  { place: `${ABOVE} xl:left-[86%] xl:w-[14%]`, reach: "w-16 md:w-20" },
];

const PEEL = { duration: 1.6, ease: [0.65, 0, 0.35, 1], delay: 0.3 };
const DOT = "absolute h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-500 shadow-[0_2px_6px_rgba(42,22,87,0.35)] transition-transform duration-300 group-hover:scale-150";

// The pad cut open in steps. It starts whole; the top sheet is drawn back from the far end.
const OpenPad = () => (
  <div aria-hidden="true" className="contents">
    <m.div initial="closed" whileInView="open" viewport={{ once: true, amount: 0.3 }} className="relative hidden drop-shadow-[0_26px_30px_rgba(42,22,87,0.20)] xl:block">
      <img src="/brand/art/pad-open-wide.webp" alt="" width="1887" height="687" loading="lazy" className="h-auto w-full" />
      <m.img
        src="/brand/art/pad-closed-wide.webp"
        alt=""
        loading="lazy"
        variants={{ closed: { clipPath: "inset(0% 0% 0% 0%)" }, open: { clipPath: "inset(0% 100% 0% 0%)", transition: PEEL } }}
        className="absolute inset-0 h-full w-full"
      />
    </m.div>
    <m.div
      initial="closed"
      whileInView="open"
      viewport={{ once: true, amount: 0.12 }}
      className="absolute -top-[8.8%] right-[54%] h-[117%] w-[17.5rem] drop-shadow-[0_18px_22px_rgba(42,22,87,0.20)] md:left-0 md:right-auto md:w-max xl:hidden"
    >
      <img src="/brand/art/pad-open-tall.webp" alt="" loading="lazy" className="h-full w-full max-w-none md:w-auto" />
      <m.img
        src="/brand/art/pad-closed-tall.webp"
        alt=""
        loading="lazy"
        variants={{ closed: { clipPath: "inset(0% 0% 0% 0%)" }, open: { clipPath: "inset(0% 0% 100% 0%)", transition: PEEL } }}
        className="absolute inset-0 h-full w-full max-w-none"
      />
    </m.div>
  </div>
);

const LayersSection = () => {
  const { visible, eyebrow, title, accent, text, items, closing, closingAccent } = useContent(HOME, "layers");

  if (!visible) return null;

  return (
    <section id="layers" aria-labelledby="layers-title" className="relative scroll-mt-16 overflow-x-clip bg-cream py-16 sm:py-20 lg:py-24">
      <div className={CONTAINER}>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-10">
          <SectionHead id="layers-title" number="05" eyebrow={eyebrow} title={title} accent={accent} stacked />
          <p className="max-w-[46ch] text-lg leading-relaxed text-ink-soft lg:pb-2">{text}</p>
        </div>

        <div className="relative my-28 xl:mb-0 xl:mt-14 xl:py-44">
          <OpenPad />
          <ol className="relative grid auto-rows-fr pl-[50%] md:pl-[22rem] xl:absolute xl:inset-0 xl:block xl:pl-0">
            {items.slice(0, SPOTS.length).map((layer, index) => {
              const { place, reach, below } = SPOTS[index];
              return (
                <li key={index} className={`group relative flex min-h-24 flex-col justify-center xl:absolute max-xl:py-1.5 xl:min-h-0 xl:pl-4 ${place}`}>
                  {/* Line to the layer: sideways beside the standing pad, upright at the lying one */}
                  <span aria-hidden="true" className={`absolute right-full top-1/2 mr-2 h-px bg-plum-800/35 xl:hidden ${reach}`}>
                    <span className={`${DOT} -left-1 -top-[0.28rem]`} />
                  </span>
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 hidden w-px bg-plum-800/30 xl:block">
                    <span className={`${DOT} -left-[0.28rem] ${below ? "top-0" : "bottom-0"}`} />
                  </span>
                  <span className="font-display text-xs tabular-nums text-brand-600 md:text-sm">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="font-display text-[1.0625rem] leading-snug text-ink transition-colors duration-300 group-hover:text-brand-600 md:text-lg xl:text-xl">{layer.title}</h3>
                  <p className="mt-0.5 text-pretty text-[0.8125rem] leading-normal text-ink-soft md:text-[0.9375rem] md:leading-relaxed">{layer.text}</p>
                </li>
              );
            })}
          </ol>
        </div>

        <FadeIn className="xl:mt-16">
          <p className="mx-auto max-w-4xl text-balance text-center font-display text-[clamp(1.75rem,4.6vw,2.75rem)] leading-[1.1] text-ink">
            {closing} <span className="text-gradient pb-1 max-sm:block">{closingAccent}</span>
          </p>
        </FadeIn>
      </div>
    </section>
  );
};

export default LayersSection;
