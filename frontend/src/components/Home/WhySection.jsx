import { ArrowRight } from "lucide-react";
import ContentLink from "../common/ContentLink";
import FadeIn from "../common/FadeIn";
import SectionHead from "../common/SectionHead";
import TextBlocks from "../common/TextBlocks";
import PadHotspots from "./PadHotspots";
import { usePageContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_LG, BTN_PLUM, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

const TEXT = "text-[1.0625rem] leading-[1.7] text-ink-soft sm:text-lg";
const QUOTE = "font-display text-[clamp(1.375rem,3.6vw,1.75rem)] leading-[1.25] text-ink";
const TITLE = "font-display text-[clamp(1.75rem,4.6vw,2.5rem)] leading-[1.1] text-ink";
const DIVIDER = "mt-14 border-t border-line pt-10 first:mt-0 first:border-t-0 first:pt-0 lg:mt-16 lg:pt-12";

const Reasons = ({ eyebrow, title, quote, body, question, bodyAfter, accent }) => (
  <div>
    <SectionHead id="why-title" number="04" eyebrow={eyebrow} title={title} className="max-w-2xl" />
    <div className="mt-10 max-w-[60ch] space-y-6 lg:mt-12">
      <FadeIn>
        <p className={`${QUOTE} border-l-2 border-brand-500 pl-5`}>{quote}</p>
      </FadeIn>
      <FadeIn className="space-y-6">
        <TextBlocks body={body} className={TEXT} listClass="space-y-2" renderItem={(item) => <span className={TEXT}>{item}</span>} />
        <p className={QUOTE}>{question}</p>
      </FadeIn>
      <FadeIn className="space-y-6">
        <p className={TEXT}>{bodyAfter}</p>
        <p className={TITLE}>
          <span className="text-gradient">{accent}</span>
        </p>
      </FadeIn>
    </div>
  </div>
);

const Points = ({ title, text, image, imageDescription, spots, listTitle, items, note }) => (
  <div className={DIVIDER}>
    <div className="max-w-[60ch]">
      <h3 className={TITLE}>{title}</h3>
      <p className={`${TEXT} mt-5`}>{text}</p>
    </div>
    <div className="mt-12 grid items-center gap-12 lg:mt-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-14">
      <PadHotspots image={image} imageDescription={imageDescription} spots={spots} />
      <div>
        <p className="text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-ink lg:pl-[5.25rem]">{listTitle}</p>
        <ul className="mt-6 space-y-5 lg:space-y-6">
          {items.map((item, index) => (
            <li key={index} className="flex items-start lg:gap-5">
              <svg aria-hidden="true" viewBox="0 0 64 12" className="mt-[0.4375rem] hidden h-3 w-16 shrink-0 text-iris-200 lg:block">
                <path d="M64 6H12" fill="none" stroke="currentColor" strokeLinecap="round" />
                <circle cx="6" cy="6" r="2.5" fill="#e94f9b" />
              </svg>
              <p className="max-w-[42ch] text-[0.9375rem] leading-relaxed text-ink-soft sm:text-base">
                <strong className="font-semibold text-ink">{item.title}</strong> {item.text}
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-[46ch] text-sm leading-relaxed text-ink-soft lg:ml-[5.25rem]">{note}</p>
      </div>
    </div>
  </div>
);

const Features = ({ title, accent, items }) => (
  <div className={DIVIDER}>
    <h3 className={`${TITLE} mx-auto max-w-2xl text-center`}>
      {title} <span className="text-gradient">{accent}</span>
    </h3>
    <ol className="mx-auto mt-8 grid max-w-5xl gap-x-10 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3">
      {items.map((feature, index) => (
        <li key={index} className="group flex items-baseline gap-3 border-b border-line py-3">
          <span className="font-display text-sm tabular-nums text-brand-500">{String(index + 1).padStart(2, "0")}</span>
          <span className="text-[0.9375rem] leading-snug text-ink-soft transition-colors group-hover:text-ink">{feature}</span>
        </li>
      ))}
    </ol>
  </div>
);

const Promise = ({ title, body, text, accent, button, secondButton }) => (
  <div className={`${DIVIDER} mx-auto max-w-2xl text-center`}>
    <h3 className={TITLE}>{title}</h3>
    <p className={`${TEXT} mt-6 whitespace-pre-line`}>{body}</p>
    <p className={`${QUOTE} mt-6`}>{text}</p>
    <p className="mt-8 font-display text-[clamp(2rem,5.4vw,3rem)] leading-[1.1]">
      <span className="text-gradient">{accent}</span>
    </p>
    <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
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
);

// The long read of the home page: our reasons, a closer look at the pad, its features, the promise. Each part can be hidden.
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
