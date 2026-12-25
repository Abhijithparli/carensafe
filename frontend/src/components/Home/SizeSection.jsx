import { useState } from "react";
import ContentLink from "../common/ContentLink";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_LG, BTN_WHITE, FOCUS_RING } from "../../constants/customerTheme";

// One flap colour per length, a soft version of the one on the pack: text-* paints the flap (its edge is an SVG in currentColor)
const FLAPS = ["text-tint-280", "text-tint-320", "text-tint-350", "text-iris-200"];
const RULER_STEP = 10;

// The edge of the flap on our packs, with its white line. `isTop`: the same edge lying down, for phones
const FlapEdge = ({ isTop }) => {
  const path = isTop
    ? "M0 100 C200 100 250 92 330 56 C400 24 440 4 500 4 C560 4 600 24 670 56 C750 92 800 100 1000 100"
    : "M100 0 C100 200 92 250 56 330 C24 400 4 440 4 500 C4 560 24 600 56 670 C92 750 100 800 100 1000";
  return (
    <svg
      aria-hidden="true"
      viewBox={isTop ? "0 0 1000 100" : "0 0 100 1000"}
      preserveAspectRatio="none"
      className={`absolute overflow-visible ${isTop ? "inset-x-0 bottom-[calc(100%-1px)] h-12 w-full lg:hidden" : "inset-y-0 right-[calc(100%-1px)] hidden h-full w-[9vw] max-w-44 lg:block"}`}
    >
      <path d={path} fill="currentColor" />
      <path d={path} fill="none" stroke="#fff" strokeWidth="3" vectorEffect="non-scaling-stroke" transform={isTop ? "translate(0 26)" : "translate(26 0)"} />
    </svg>
  );
};

// Pick a length and the page becomes that pack: flap colour, picture, ruler, and a number as wide as the pad is long
const SizeSection = () => {
  const { visible, title, text, items, buttonLabel, note } = useContent(HOME, "sizes");
  const [selected, setSelected] = useState(0);
  if (!visible || items.length === 0) return null;

  const active = Math.min(selected, items.length - 1);
  const lengths = items.map(({ length }) => Number(length) || 0);
  const longest = Math.max(...lengths, 1);
  const shortest = Math.min(...lengths);
  // Mona Sans goes from 75 (narrow) to 125 (wide)
  const width = longest === shortest ? 125 : 75 + ((lengths[active] - shortest) / (longest - shortest)) * 50;
  const { length, name, text: detail, link } = items[active];

  return (
    <section id="sizes" aria-labelledby="sizes-title" className="scroll-mt-20 overflow-hidden bg-plum-800 text-white lg:grid lg:min-h-[46rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col justify-center px-5 pb-24 pt-16 sm:px-8 lg:py-20 lg:pl-12 lg:pr-[12vw] 2xl:pl-24">
        <h2 id="sizes-title" className="display-lg">
          {title}
        </h2>
        <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-white/80">{text}</p>

        <div role="group" aria-label={title} className="mt-9 flex flex-col gap-2">
          {items.map((item, index) => (
            <button
              key={index}
              type="button"
              aria-pressed={index === active}
              onClick={() => setSelected(index)}
              className={`flex items-baseline justify-between gap-4 rounded-2xl px-5 py-4 text-left transition-colors duration-300 ${FOCUS_RING} focus-visible:ring-offset-0 ${
                index === active ? "bg-white text-plum-800" : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <span className="font-display text-xl sm:text-2xl">{item.name}</span>
              <span className="text-lg font-semibold tabular-nums">{item.length} mm</span>
            </button>
          ))}
        </div>
        <p aria-live="polite" className="mt-6 min-h-[5.25rem] max-w-[44ch] text-lg leading-relaxed">
          {detail}
        </p>
        <ContentLink to={link} aria-label={`${buttonLabel}: ${name}`} className={`${BTN_WHITE} ${BTN_LG} mt-4 self-start`}>
          {buttonLabel}
        </ContentLink>
      </div>

      <div className={`relative flex min-h-[30rem] flex-col transition-colors duration-700 ease-glide sm:min-h-[38rem] ${FLAPS[active % FLAPS.length]}`}>
        <FlapEdge isTop />
        <FlapEdge />
        <div aria-hidden="true" className="relative flex flex-1 flex-col overflow-hidden bg-current pb-24">
          <div className="relative flex flex-1 flex-col text-plum-800">
            <p
              style={{ fontVariationSettings: `"wdth" ${width}` }}
              className="pt-6 text-center text-[clamp(9rem,41vw,17rem)] font-black leading-[0.85] tracking-[-0.05em] transition-[font-variation-settings] duration-700 ease-glide lg:pt-14 lg:text-[clamp(13rem,21vw,24rem)]"
            >
              {length}
            </p>
            <div className="relative flex-1">
              {items.map(({ image }, index) => (
                <img
                  key={index}
                  src={image}
                  alt=""
                  loading="lazy"
                  className={`absolute left-1/2 top-[-14%] w-[min(78%,34rem)] -translate-x-1/2 drop-shadow-[0_28px_28px_rgba(29,9,81,0.35)] transition-all duration-700 ease-glide ${
                    index === active ? "-rotate-6 opacity-100" : index < active ? "-translate-x-[160%] -rotate-[24deg] opacity-0" : "translate-x-[60%] rotate-12 opacity-0"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
        {/* A ruler as long as the longest pad, filled up to the chosen one */}
        <div aria-hidden="true" className="absolute inset-x-5 bottom-6 sm:inset-x-10 text-plum-800">
          <div className="flex h-7 items-end justify-between">
            {Array.from({ length: Math.floor(longest / RULER_STEP) + 1 }, (_, index) => (
              <span
                key={index}
                className={`w-0.5 bg-current transition-opacity duration-500 ${index % 5 === 0 ? "h-7" : "h-3.5"} ${index * RULER_STEP <= lengths[active] ? "opacity-100" : "opacity-25"}`}
              />
            ))}
          </div>
          {note && <p className="mt-3 text-sm font-semibold">{note}</p>}
        </div>
      </div>
    </section>
  );
};

export default SizeSection;
