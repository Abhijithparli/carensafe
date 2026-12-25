import { useEffect, useRef, useState } from "react";
import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { CONTAINER } from "../../constants/customerTheme";

const BODY = "M320 68c62 0 114 28 114 84 0 104-18 194-18 300 0 74 24 176 24 246 0 78-56 132-120 132S200 776 200 698c0-70 24-172 24-246 0-106-18-196-18-300 0-56 52-84 114-84z";
const LEFT_WING = "M226 392c-56-16-108 8-122 54-11 36 20 72 82 72 22 0 36-10 40-22z";
const RIGHT_WING = "M414 392c56-16 108 8 122 54 11 36-20 72-82 72-22 0-36-10-40-22z";
const GAP = 46; // vertical distance between two layers in the drawing
// Colour of each sheet in the drawing and of its bar on phones; outer sheets are full size with wings, inner ones narrower
const SHEETS = [
  { fill: "#ffffff", bar: "bg-white" },
  { fill: "#f59bc4", bar: "bg-brand-300" },
  { fill: "#cfe8d5", bar: "bg-[#cfe8d5]" },
  { fill: "#ffd6a6", bar: "bg-tint-280" },
  { fill: "#d5d3e4", bar: "bg-[#d5d3e4]" },
  { fill: "#3d2675", bar: "bg-plum-700" },
  { fill: "#fbbedb", bar: "bg-tint-320" },
  { fill: "#a9dfeb", bar: "bg-tint-350" },
  { fill: "#e7def7", bar: "bg-iris-100" },
];

// The nine sheets seen at an angle, stacked bottom to top; the active one is outlined and lifted out to the side
const LayerStack = ({ count, active }) => (
  <svg viewBox="0 0 640 960" aria-hidden="true" className="h-full w-full overflow-visible">
    {Array.from({ length: count }, (_, i) => count - 1 - i)
      .map((index) => {
        const { fill } = SHEETS[index % SHEETS.length];
        const isActive = index === active;
        const isOuter = index === 0 || index === count - 1;
        const scale = isOuter ? 1 : 0.86 + index * 0.01;
        return (
          <g
            key={index}
            className={`transition-all duration-500 ${isActive ? "translate-x-8" : ""} drop-shadow-[0_10px_10px_rgba(42,22,87,0.14)]`}
          >
            <g
              transform={`translate(${320 - 320 * scale} ${250 + index * GAP - 450 * 0.52 * scale}) scale(${scale} ${0.52 * scale})`}
              fill={fill}
              stroke={isActive ? "#e94f9b" : "rgba(42,22,87,0.14)"}
              strokeWidth={isActive ? 5 : 2}
              className="transition-[stroke] duration-300"
            >
              {isOuter && (
                <>
                  <path d={LEFT_WING} />
                  <path d={RIGHT_WING} />
                </>
              )}
              <path d={BODY} />
              {index === 0 && <rect x="284" y="170" width="72" height="540" rx="22" fill="#e94f9b" fillOpacity="0.75" stroke="none" />}
            </g>
          </g>
        );
      })}
  </svg>
);

const LayersSection = () => {
  const { visible, eyebrow, title, accent, text, items, closing, closingAccent } = useContent(HOME, "layers");
  const [active, setActive] = useState(0);
  const listRef = useRef(null);

  // The layer whose text is nearest the middle of the screen is the active one
  useEffect(() => {
    if (!visible) return undefined;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(Number(entry.target.dataset.index))),
      { rootMargin: "-45% 0px -45% 0px" }
    );
    [...listRef.current.children].forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [visible, items.length]);

  if (!visible) return null;

  return (
    <section id="layers" aria-labelledby="layers-title" className="relative scroll-mt-16 bg-cream py-16 sm:py-20 lg:py-24">
      <div className={CONTAINER}>
        <SectionHead
          id="layers-title"
          number="05"
          eyebrow={eyebrow}
          title={title}
          accent={accent}
          stacked
          lead={text}
          className="max-w-2xl"
        />
        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-16">
          <div className="hidden lg:block">
            <div className="sticky top-28">
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[24rem]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[999px] bg-[radial-gradient(50%_40%_at_58%_30%,rgba(251,217,234,0.7),transparent_70%),radial-gradient(46%_38%_at_36%_74%,rgba(231,222,247,0.7),transparent_72%)]"
                />
                <div className="relative h-full">
                  <LayerStack count={items.length} active={Math.min(active, items.length - 1)} />
                </div>
              </div>
            </div>
          </div>
          <ol ref={listRef} className="lg:py-[10vh]">
            {items.map((layer, index) => {
              const isActive = index === active;
              return (
                <li key={index} data-index={index} className="flex items-start gap-4 border-b border-line py-5 lg:gap-5 lg:py-6">
                  <span aria-hidden="true" className="mt-1.5 flex h-3 w-14 shrink-0 items-center justify-center lg:hidden">
                    <span className={`h-2 rounded-full border border-plum-800/12 w-full ${SHEETS[index % SHEETS.length].bar}`} />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`mt-2.5 hidden h-px shrink-0 transition-all duration-300 lg:block ${isActive ? "w-10 bg-brand-500" : "w-5 bg-iris-200"}`}
                  />
                  <div className="min-w-0">
                    <h3 className="flex flex-wrap items-baseline gap-x-2 text-[0.6875rem] font-bold uppercase tracking-[0.18em]">
                      <span className={`font-display text-sm tabular-nums tracking-normal transition-colors ${isActive ? "text-brand-500" : "text-ink-faint"}`}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span aria-hidden="true" className="text-ink-faint">
                        -
                      </span>
                      <span className={`transition-colors ${isActive ? "text-ink" : "text-ink-soft"}`}>{layer.title}</span>
                    </h3>
                    <p className="mt-1.5 max-w-[46ch] text-[0.9375rem] leading-relaxed text-ink-soft">{layer.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <p className="mx-auto mt-14 max-w-2xl text-center font-display text-[clamp(1.75rem,4.6vw,2.5rem)] leading-[1.1] text-ink lg:mt-16">
          {closing} <span className="text-gradient">{closingAccent}</span>
        </p>
      </div>
    </section>
  );
};

export default LayersSection;
