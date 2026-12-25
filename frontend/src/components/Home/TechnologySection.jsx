import { useState } from "react";
import { ArrowRight, Check, Leaf, Minus, Plus } from "lucide-react";
import ContentLink from "../common/ContentLink";
import SectionHead from "../common/SectionHead";
import { useScrollStep } from "../../hooks/common/useScrollStep";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_GRADIENT, BTN_LG, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

const GLOW =
  "bg-[radial-gradient(58%_48%_at_50%_44%,rgba(154,109,232,0.45),transparent_70%),radial-gradient(46%_34%_at_50%_78%,rgba(233,79,155,0.3),transparent_72%)]";

const PadImage = ({ image, imageDescription, className }) => (
  <div className={`relative mx-auto ${className}`}>
    <div aria-hidden="true" className={`pointer-events-none absolute -inset-x-16 -inset-y-12 ${GLOW}`} />
    <img src={image} alt={imageDescription} loading="lazy" className="relative w-full drop-shadow-[0_30px_40px_rgba(0,0,0,0.35)]" />
  </div>
);

const Callouts = ({ items, side }) => {
  const isLeft = side === "left";
  return (
    <ul className={`flex flex-col gap-7 ${isLeft ? "items-end" : "items-start"}`}>
      {items.map(({ title, text }, index) => (
        <li key={index} className={`animate-fade-in flex items-start gap-3 ${isLeft ? "flex-row-reverse text-right" : "text-left"}`}>
          <svg aria-hidden="true" viewBox="0 0 56 12" className={`mt-0.5 h-3 w-14 shrink-0 text-blush/45 ${isLeft ? "" : "rotate-180"}`}>
            <path d="M0 6H50" fill="none" stroke="currentColor" strokeLinecap="round" />
            <circle cx="53" cy="6" r="2.5" fill="#e94f9b" />
          </svg>
          <div className="min-w-0">
            <h3 className="text-[0.6875rem] font-bold uppercase leading-tight tracking-[0.16em] text-cream">{title}</h3>
            <p className="mt-1.5 max-w-[26ch] text-[0.8125rem] leading-relaxed text-cream/60">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};

// Wide screens: the section stays in place while scrolling moves through the four groups
const TechnologyScroller = ({ groups, ...picture }) => {
  const { ref, step, goTo } = useScrollStep(groups.length);
  const items = groups[Math.min(step, groups.length - 1)].items;
  const half = Math.ceil(items.length / 2);

  return (
    <div ref={ref} className="relative mt-8 hidden h-[200vh] lg:block">
      <div className="sticky top-0 flex h-screen flex-col justify-center gap-10">
        <div role="group" aria-label="Technology groups" className="flex flex-wrap items-center justify-center gap-2">
          {groups.map(({ title }, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goTo(index)}
              aria-pressed={index === step}
              className={`h-9 rounded-full px-4 text-[0.6875rem] font-bold uppercase tracking-[0.16em] transition-all duration-300 ${FOCUS_RING} ${
                index === step
                  ? "bg-brand-gradient text-white shadow-[0_8px_22px_-12px_rgba(233,79,155,0.9)]"
                  : "border border-cream/20 text-cream/55 hover:border-cream/40 hover:text-cream"
              }`}
            >
              {title}
            </button>
          ))}
        </div>
        <div className="grid w-full grid-cols-[1fr_auto_1fr] items-center gap-10">
          <Callouts key={`left-${step}`} side="left" items={items.slice(0, half)} />
          <PadImage {...picture} className="w-[clamp(12rem,18vw,15rem)]" />
          <Callouts key={`right-${step}`} side="right" items={items.slice(half)} />
        </div>
      </div>
    </div>
  );
};

// Phones / tablets: the same groups as an accordion
const TechnologyAccordion = ({ groups, ...picture }) => {
  const [open, setOpen] = useState(0);
  return (
    <div className="mt-10 lg:hidden">
      <PadImage {...picture} className="w-48" />
      <div className="mt-10">
        {groups.map(({ title, items }, index) => {
          const isOpen = index === open;
          const Icon = isOpen ? Minus : Plus;
          return (
            <div key={index} className="border-b border-cream/15">
              <h3>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : index)}
                  aria-expanded={isOpen}
                  aria-controls={`technology-${index}`}
                  className={`flex w-full items-center justify-between gap-4 py-4 text-left ${FOCUS_RING}`}
                >
                  <span className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-cream">{title}</span>
                  <span className="flex items-center gap-3">
                    <span className="text-xs tabular-nums text-cream/45">{String(items.length).padStart(2, "0")}</span>
                    <Icon aria-hidden="true" className={`h-4 w-4 ${isOpen ? "text-blush" : "text-cream/50"}`} />
                  </span>
                </button>
              </h3>
              <ul id={`technology-${index}`} hidden={!isOpen}>
                {items.map((item, i) => (
                  <li key={i} className="pb-4 pl-4">
                    <p className="text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-blush">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-cream/60">{item.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const TechnologySection = () => {
  const content = useContent(HOME, "technology");
  const { visible, eyebrow, title, accent, text, image, imageDescription, groups, closing, closingAccent, highlight, points, button, secondButton } = content;
  if (!visible) return null;
  const parts = { groups, image, imageDescription };
  return (
    <section id="technology" aria-labelledby="technology-title" className="relative scroll-mt-16 bg-plum-800 py-16 text-cream sm:py-20 lg:py-24">
      <div className={CONTAINER}>
        <SectionHead id="technology-title" tone="dark" align="center" number="06" eyebrow={eyebrow} title={title} accent={accent} stacked lead={text} />
        {groups.length > 0 && (
          <>
            <TechnologyScroller {...parts} />
            <TechnologyAccordion {...parts} />
          </>
        )}

        <div className="mt-14 text-center lg:mt-16">
          <p className="mx-auto max-w-2xl font-display text-[clamp(1.75rem,4.6vw,2.5rem)] leading-[1.1]">
            <span className="block">{closing}</span>
            <span className="text-gradient-light block pb-1">{closingAccent}</span>
          </p>
          {highlight && (
            <p className="mt-6 inline-flex items-center gap-2 text-sm font-bold sm:text-base">
              <Leaf aria-hidden="true" className="h-4 w-4 shrink-0 text-blush" />
              {highlight}
            </p>
          )}
          <ul className="mt-4 flex flex-wrap justify-center gap-2.5">
            {points.map((point, index) => (
              <li key={index} className="glass-dark inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[0.8125rem] text-cream/80">
                <Check aria-hidden="true" className="h-3.5 w-3.5 text-blush" />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <ContentLink to={button.link} className={`${BTN_GRADIENT} ${BTN_LG}`}>
              {button.label}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </ContentLink>
            {secondButton.label && (
              <ContentLink
                to={secondButton.link}
                className={`inline-flex items-center gap-1.5 rounded-btn px-2 py-3 text-sm font-bold text-cream underline-offset-4 transition-colors hover:text-blush hover:underline ${FOCUS_RING}`}
              >
                {secondButton.label}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </ContentLink>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechnologySection;
