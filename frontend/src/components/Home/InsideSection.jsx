import { useState } from "react";
import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { FOCUS_RING, SHELL } from "../../constants/customerTheme";

const SHEETS = ["bg-white", "bg-brand-500", "bg-tint-280", "bg-iris-500", "bg-brand-200", "bg-plum-800", "bg-tint-350", "bg-brand-300", "bg-white"];
const GAP = 30; // distance between two sheets of the stack

// The pad taken apart: sheets floating above each other in 3D, the chosen one slides out
const SheetStack = ({ image, count, active }) => (
  <div aria-hidden="true" className="relative mx-auto h-[24rem] w-full max-w-[34rem] [perspective:1600px] sm:h-[32rem] lg:h-[42rem]">
    <div className="absolute left-1/2 top-1/2 h-[24rem] w-[16rem] -translate-x-1/2 -translate-y-[34%] scale-[0.68] transform-3d sm:scale-110 lg:scale-[1.32]">
      <div className="h-full w-full transform-3d [transform:rotateX(58deg)_rotateZ(-38deg)]">
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            style={{
              transform: `translate3d(${index === active ? 92 : 0}px, 0, ${(count - 1 - index) * GAP}px)`,
              maskImage: `url("${encodeURI(image)}")`,
            }}
            className={`absolute inset-0 transition-transform duration-700 ease-glide mask-contain mask-center mask-no-repeat ${SHEETS[index % SHEETS.length]}`}
          >
            {index === 0 && <img src={image} alt="" loading="lazy" className="h-full w-full object-contain" />}
          </div>
        ))}
      </div>
    </div>
  </div>
);

const InsideSection = () => {
  const { visible, title, text, image, layers } = useContent(HOME, "inside");
  const [selected, setSelected] = useState(0);
  if (!visible || layers.length === 0) return null;
  const active = Math.min(selected, layers.length - 1);

  return (
    <section id="inside" aria-labelledby="inside-title" className="scroll-mt-20 bg-iris-100 py-section">
      <div className={`${SHELL} grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16`}>
        <SheetStack image={image} count={layers.length} active={active} />
        <div>
          <SectionHead id="inside-title" title={title} lead={text} />
          {/* Numbered, because the order is the point: skin side first */}
          <ol className="mt-8">
            {layers.map((layer, index) => {
              const isActive = index === active;
              return (
                <li key={index} className="border-t-2 border-plum-800/12 last:border-b-2">
                  <button
                    type="button"
                    onClick={() => setSelected(index)}
                    aria-expanded={isActive}
                    className={`flex w-full items-baseline gap-5 rounded-sm py-3 text-left transition-colors ${FOCUS_RING} ${isActive ? "text-brand-600" : "text-ink hover:text-brand-600"}`}
                  >
                    <span className="w-5 shrink-0 font-bold tabular-nums">{index + 1}</span>
                    <span className="font-display text-lg leading-snug sm:text-xl">{layer.title}</span>
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-500 ease-glide ${isActive ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <p inert={!isActive} className="overflow-hidden pl-10 leading-relaxed text-ink">
                      <span className="block max-w-[52ch] pb-4">{layer.text}</span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default InsideSection;
