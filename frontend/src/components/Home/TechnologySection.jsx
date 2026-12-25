import { useState } from "react";
import { ArrowRight, Check, Leaf } from "lucide-react";
import ContentLink from "../common/ContentLink";
import FadeIn from "../common/FadeIn";
import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_PLUM, BTN_LG, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

// One group as a picture panel. Closed: a narrow strip with its name. Open: wide, with its materials over the picture;
// the picture is a close-up of the material last pointed at.
const GroupPanel = ({ title, items, isOpen, onOpen }) => {
  const [material, setMaterial] = useState(0);
  const chosen = Math.min(material, items.length - 1);

  return (
    <li
      onMouseEnter={onOpen}
      className={`group relative overflow-hidden rounded-[22px] bg-plum-700 transition-[height,flex-grow] duration-700 ease-glide lg:h-[34rem] lg:basis-0 ${
        isOpen ? "h-[29rem] lg:grow-[4.6]" : "h-20 lg:grow"
      }`}
    >
      {items.map(({ image }, index) => (
        <img
          key={index}
          src={image}
          alt=""
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform,object-position] duration-1000 ease-glide ${index === chosen ? "opacity-100" : "opacity-0"} ${
            isOpen ? "scale-100 object-top" : "scale-110 object-center group-hover:scale-105 lg:object-top"
          }`}
        />
      ))}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-linear-to-t from-plum-900 via-plum-900/80 via-60% to-transparent to-90% transition-opacity duration-700 lg:via-plum-900/75 lg:via-42% lg:to-78% ${isOpen ? "opacity-100" : "opacity-0"}`}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-linear-to-r from-plum-900/90 via-plum-900/45 to-transparent transition-opacity duration-700 lg:bg-linear-to-t lg:from-plum-900/90 lg:via-plum-900/10 lg:to-transparent ${isOpen ? "opacity-0" : "opacity-100"}`}
      />

      {/* Closed: the whole strip is the button */}
      <h3>
        <button
          type="button"
          onClick={onOpen}
          onFocus={onOpen}
          aria-expanded={isOpen}
          className={`absolute inset-0 flex items-center gap-4 rounded-[22px] px-6 text-left transition-opacity duration-300 lg:flex-col lg:items-start lg:justify-end lg:gap-1 lg:p-6 ${FOCUS_RING} focus-visible:ring-inset ${
            isOpen ? "pointer-events-none opacity-0" : "opacity-100 delay-300"
          }`}
        >
          <span className="font-display text-sm tabular-nums text-blush">{String(items.length).padStart(2, "0")}</span>
          <span className="font-display text-xl text-cream xl:text-2xl">{title}</span>
        </button>
      </h3>

      {/* Open: fixed width on wide screens, so the text doesn't reflow while the panel grows */}
      <div
        inert={!isOpen}
        className={`absolute bottom-0 left-0 w-full p-6 transition-[opacity,transform] duration-500 ease-glide lg:w-[34rem] lg:p-8 xl:w-[44rem] ${
          isOpen ? "opacity-100 delay-200" : "translate-y-4 opacity-0"
        }`}
      >
        <p aria-hidden="true" className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-none text-cream">
          {title}
        </p>
        <ul className="mt-4 grid lg:mt-6 lg:grid-cols-2 lg:gap-x-8">
          {items.map((item, index) => (
            <li key={index} className="border-t border-cream/25">
              <button
                type="button"
                onClick={() => setMaterial(index)}
                onMouseEnter={() => setMaterial(index)}
                onFocus={() => setMaterial(index)}
                aria-pressed={index === chosen}
                className={`relative w-full py-2.5 text-left lg:py-3.5 ${FOCUS_RING} focus-visible:ring-offset-0`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -top-px left-0 h-0.5 w-full origin-left bg-brand-gradient transition-transform duration-500 ease-glide ${index === chosen ? "" : "scale-x-0"}`}
                />
                <span className="block font-display text-lg leading-snug text-cream lg:text-xl">{item.title}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-cream/80 lg:text-[0.9375rem]">{item.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
};

const TechnologySection = () => {
  const { visible, eyebrow, title, accent, text, groups, closing, closingAccent, highlight, points, button, secondButton } = useContent(HOME, "technology");
  const [open, setOpen] = useState(0);
  if (!visible) return null;

  return (
    <section id="technology" aria-labelledby="technology-title" className="relative scroll-mt-16 bg-lavender py-16 text-ink sm:py-20 lg:py-24">
      <div className={CONTAINER}>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-10">
          <SectionHead id="technology-title" number="06" eyebrow={eyebrow} title={title} accent={accent} stacked />
          <p className="max-w-[46ch] text-lg leading-relaxed text-ink-soft lg:pb-2">{text}</p>
        </div>
        {groups.length > 0 && (
          <ul className="mt-10 flex flex-col gap-3 lg:mt-14 lg:flex-row lg:gap-4">
            {groups.map((group, index) => (
              <GroupPanel key={index} {...group} isOpen={index === Math.min(open, groups.length - 1)} onOpen={() => setOpen(index)} />
            ))}
          </ul>
        )}

        <FadeIn className="mt-14 grid gap-8 lg:mt-20 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-x-16">
          <div>
            <p className="font-display text-[clamp(1.75rem,4.6vw,2.75rem)] leading-[1.1]">
              <span className="block">{closing}</span>
              <span className="text-gradient block pb-1">{closingAccent}</span>
            </p>
            <div className="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
              <ContentLink to={button.link} className={`${BTN_PLUM} ${BTN_LG}`}>
                {button.label}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </ContentLink>
              {secondButton.label && (
                <ContentLink
                  to={secondButton.link}
                  className={`inline-flex items-center gap-1.5 rounded-btn px-2 py-3 text-sm font-bold text-ink underline-offset-4 transition-colors hover:text-brand-600 hover:underline ${FOCUS_RING}`}
                >
                  {secondButton.label}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </ContentLink>
              )}
            </div>
          </div>
          <div>
            {highlight && (
              <p className="flex items-center gap-2.5 font-bold">
                <Leaf aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-500" />
                {highlight}
              </p>
            )}
            <ul className="mt-4 grid grid-cols-2 gap-x-8 border-t border-iris-200">
              {points.map((point, index) => (
                <li key={index} className="flex items-center gap-2.5 border-b border-iris-200 py-3 text-ink-soft">
                  <Check aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-500" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </FadeIn>
      </div>
    </section>
  );
};

export default TechnologySection;
