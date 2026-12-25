import { useState } from "react";
import { ArrowRight } from "lucide-react";
import ContentLink from "../common/ContentLink";
import FadeIn from "../common/FadeIn";
import SectionHead from "../common/SectionHead";
import TextBlocks from "../common/TextBlocks";
import PadHotspots from "./PadHotspots";
import { usePageContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_LG, BTN_PLUM, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

const TEXT = "text-[1.0625rem] leading-[1.7] text-ink-soft";
const TITLE = "text-balance font-display text-[clamp(1.875rem,4.6vw,2.75rem)] leading-[1.08] text-ink";
const QUOTE = "font-display text-[clamp(1.375rem,3vw,1.75rem)] leading-[1.25] text-ink";
const PART = "mt-14 border-t border-line pt-14 first:mt-0 first:border-t-0 first:pt-0 lg:mt-20 lg:pt-20";
const PHOTO = "w-full rounded-[22px] bg-brand-gradient-soft object-cover shadow-[0_34px_68px_-34px_rgba(42,22,87,0.42)]";

const Reasons = ({ eyebrow, title, quote, body, question, bodyAfter, accent, image, imageDescription }) => (
  <div className={PART}>
    <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
      <div>
        <SectionHead id="why-title" number="04" eyebrow={eyebrow} title={title} />
        <FadeIn className="mt-8 max-w-[60ch] space-y-5">
          <p className={`${QUOTE} mb-7 border-l-2 border-brand-500 pl-5`}>{quote}</p>
          <TextBlocks body={body} className={TEXT} listClass="space-y-2" renderItem={(item) => <span className={TEXT}>{item}</span>} />
        </FadeIn>
      </div>
      {image && (
        <FadeIn>
          <img src={image} alt={imageDescription} loading="lazy" className={`${PHOTO} aspect-[5/4]`} />
        </FadeIn>
      )}
    </div>
    <FadeIn className="mt-12 grid gap-6 lg:mt-16 lg:grid-cols-2 lg:items-center lg:gap-16">
      <p className={TITLE}>{question}</p>
      <div>
        <p className={TEXT}>{bodyAfter}</p>
        <p className={`${QUOTE} mt-4`}>
          <span className="text-gradient">{accent}</span>
        </p>
      </div>
    </FadeIn>
  </div>
);

const Points = ({ title, text, image, imageDescription, spots, listTitle, items, note }) => {
  const [chosen, setChosen] = useState(0);
  return (
    <div className={PART}>
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[1fr_auto_auto_1fr]">
        <div className="lg:col-start-2 lg:row-start-2">
          <h3 className={TITLE}>{title}</h3>
          <p className={`${TEXT} mt-4 max-w-[52ch]`}>{text}</p>
        </div>
        <div className="lg:col-start-1 lg:row-span-4 lg:row-start-1">
          <PadHotspots image={image} imageDescription={imageDescription} spots={spots} chosen={chosen} onChoose={setChosen} />
        </div>
        <ol className="lg:col-start-2 lg:row-start-3">
          {spots.map((spot, index) => {
            const isChosen = chosen === index;
            return (
              <li key={index} className="border-t border-line last:border-b">
                <button
                  type="button"
                  onClick={() => setChosen(index)}
                  onMouseEnter={() => setChosen(index)}
                  aria-pressed={isChosen}
                  className={`relative grid w-full grid-cols-[2rem_1fr] gap-x-3 py-4 text-left sm:grid-cols-[2rem_11rem_1fr] sm:items-baseline ${FOCUS_RING}`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -top-px left-0 h-px w-full origin-left bg-brand-gradient transition-transform duration-500 ease-glide ${isChosen ? "" : "scale-x-0"}`}
                  />
                  <span className={`font-display text-sm tabular-nums transition-colors duration-300 ${isChosen ? "text-brand-600" : "text-ink-faint"}`}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className={`font-display text-lg leading-snug transition-colors duration-300 ${isChosen ? "text-brand-600" : "text-ink"}`}>{spot.title}</span>
                  <span className="col-start-2 mt-1 text-[0.9375rem] leading-relaxed text-ink-soft sm:col-start-3 sm:mt-0">{spot.text}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="eyebrow mt-12 text-ink-soft lg:mt-16">{listTitle}</p>
      <ul className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => (
          <li key={index} className="border-t border-line pt-4">
            <p className="font-display text-lg leading-snug text-ink">{item.title}</p>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-soft">{item.text}</p>
          </li>
        ))}
      </ul>
      {note && <p className="mt-7 text-sm leading-relaxed text-ink-soft">{note}</p>}
    </div>
  );
};

// The features as one running line of large words
const Features = ({ title, accent, items }) => (
  <div className={`${PART} text-center`}>
    <h3 className={TITLE}>
      {title} <span className="text-gradient pb-1">{accent}</span>
    </h3>
    <ul className="mx-auto mt-7 flex max-w-5xl flex-wrap justify-center gap-y-1.5 lg:mt-9">
      {items.map((feature, index) => (
        <li key={index} className="group flex items-center font-display text-[clamp(1.125rem,2.2vw,1.625rem)] leading-snug text-ink-soft transition-colors duration-300 hover:text-brand-600">
          {feature}
          <span aria-hidden="true" className="mx-3 h-1.5 w-1.5 rounded-full bg-brand-500/60 group-last:hidden sm:mx-4" />
        </li>
      ))}
    </ul>
  </div>
);

const Promise = ({ title, body, text, accent, button, secondButton, image, imageDescription }) => (
  <div className={`${PART} grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16`}>
    <div>
      <h3 className={TITLE}>{title}</h3>
      <p className={`${TEXT} mt-5 whitespace-pre-line`}>{body}</p>
      <p className={`${QUOTE} mt-6 text-balance`}>{text}</p>
      <p className="mt-3 font-display text-[clamp(1.875rem,4vw,2.75rem)] leading-tight">
        <span className="text-gradient">{accent}</span>
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
        <ContentLink to={button.link} className={`${BTN_PLUM} ${BTN_LG}`}>
          {button.label}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </ContentLink>
        {secondButton.label && (
          <ContentLink
            to={secondButton.link}
            className={`inline-flex items-center gap-1.5 rounded-btn px-2 py-3 text-sm font-bold text-ink underline-offset-4 transition-colors hover:text-brand-500 hover:underline ${FOCUS_RING}`}
          >
            {secondButton.label}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </ContentLink>
        )}
      </div>
    </div>
    {image && (
      <FadeIn>
        <img src={image} alt={imageDescription} loading="lazy" className={`${PHOTO} aspect-[3/2] object-top`} />
      </FadeIn>
    )}
  </div>
);

// Our reasons, a closer look at the pad, its features and the promise, with thin rules between. Each part can be hidden.
const WhySection = () => {
  const { why, points, features, promise } = usePageContent(HOME);
  if (![why, points, features, promise].some(({ visible }) => visible)) return null;
  return (
    <section id="why" aria-label={why.eyebrow} className="relative scroll-mt-16 overflow-hidden bg-cream py-16 sm:py-20 lg:py-24">
      <div className={CONTAINER}>
        {why.visible && <Reasons {...why} />}
        {points.visible && <Points {...points} />}
        {features.visible && <Features {...features} />}
        {promise.visible && <Promise {...promise} />}
      </div>
    </section>
  );
};

export default WhySection;
