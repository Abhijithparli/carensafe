import { ArrowRight } from "lucide-react";
import StorePage from "../../components/Layout/StorePage";
import ContentLink from "../../components/common/ContentLink";
import FadeIn from "../../components/common/FadeIn";
import SectionHead from "../../components/common/SectionHead";
import StoryHero from "../../components/common/StoryHero";
import TextBlocks from "../../components/common/TextBlocks";
import TextLink from "../../components/common/TextLink";
import { ABOUT } from "../../content/about";
import { usePageContent } from "../../hooks/common/useContent";
import { usePageTitle } from "../../hooks/common/usePageTitle";
import { BTN_LG, BTN_OUTLINE, BTN_PLUM, CONTAINER, SHELL } from "../../constants/customerTheme";

const SPLIT = "grid gap-y-10 lg:grid-cols-12 lg:gap-x-14";
const COPY = "space-y-5 lg:col-span-6 lg:col-start-7 lg:pt-2";
const BODY = "text-[1.0625rem] leading-[1.68] text-ink-soft";
const LINE = "font-display text-[1.5rem] leading-[1.28] text-ink sm:text-[1.75rem]";
const QUOTE = "border-l-2 border-brand-500 pl-5";
const LABEL = "font-sans text-[0.6875rem] font-bold uppercase tracking-[0.2em]";

const Band = ({ tone = "bg-white", label, children }) => (
  <section aria-label={label} className={`relative overflow-hidden py-section ${tone}`}>
    <div className={CONTAINER}>{children}</div>
  </section>
);

const Body = ({ text }) => (
  <TextBlocks body={text} className={BODY} listClass="space-y-2" renderItem={(item) => <span className={BODY}>{item}</span>} />
);

// Our Story: how Care N Safe began, how the pad was made, what it stands for. Texts and pictures: content/about.js
const AboutPage = () => {
  const { hero, beginning, everyday, question, journey, numbers, today, vision, motto, closing } = usePageContent(ABOUT);
  usePageTitle("Our Story");

  return (
    <StorePage>
      <StoryHero {...hero} />

      {beginning.visible && (
        <Band label={beginning.eyebrow}>
          <div className={SPLIT}>
            <SectionHead className="lg:col-span-5" eyebrow={beginning.eyebrow} title={beginning.title} />
            <FadeIn className={COPY}>
              <Body text={beginning.body} />
              <p className={`${LINE} ${QUOTE}`}>{beginning.quote}</p>
            </FadeIn>
          </div>
        </Band>
      )}

      {everyday.visible && (
        <Band label={everyday.eyebrow} tone="bg-cream">
          <SectionHead eyebrow={everyday.eyebrow} title={everyday.title} />
          <ul className="mt-12 grid gap-x-14 sm:grid-cols-2 lg:mt-14">
            {everyday.items.map(({ text }, index) => (
              <li key={index} className="border-t border-line py-6">
                <span className="font-display text-sm tabular-nums text-brand-500">{String(index + 1).padStart(2, "0")}</span>
                <p className="mt-3 max-w-[40ch] font-display text-[1.25rem] leading-[1.4] text-ink sm:text-[1.375rem]">{text}</p>
              </li>
            ))}
          </ul>
          <div className={`mt-4 border-t border-line pt-10 lg:pt-12 ${SPLIT}`}>
            <p className={`${LINE} max-w-[24ch] lg:col-span-5`}>{everyday.statement}</p>
            <FadeIn className={COPY}>
              <Body text={everyday.body} />
            </FadeIn>
          </div>
        </Band>
      )}

      {question.visible && (
        <Band label={question.eyebrow} tone="bg-plum-800 text-cream">
          <p className="eyebrow text-blush/80">{question.eyebrow}</p>
          <p className="mt-6 text-lg text-cream/75">{question.lead}</p>
          <FadeIn>
            <h2 className="mt-4 max-w-[30ch] font-display text-[clamp(1.875rem,6vw,2.5rem)] leading-[1.12] lg:text-[clamp(2.25rem,3.4vw,3rem)]">{question.title}</h2>
          </FadeIn>
          <div className="mt-14 grid gap-x-12 gap-y-6 border-t border-cream/20 pt-8 text-[1.0625rem] leading-[1.68] text-cream/85 sm:grid-cols-2 lg:mt-16">
            <p className="max-w-[44ch]">{question.textLeft}</p>
            <p className="max-w-[44ch]">{question.textRight}</p>
          </div>
        </Band>
      )}

      {journey.visible && (
        <Band label={journey.eyebrow} tone="bg-cream">
          <SectionHead eyebrow={journey.eyebrow} title={journey.title} lead={journey.text} />
          <div className="relative mt-14 lg:mt-16">
            <span aria-hidden="true" className="absolute left-[5px] top-2 h-full w-px bg-brand-gradient lg:left-0 lg:top-[5px] lg:h-px lg:w-full" />
            <ol className="grid gap-y-9 lg:auto-cols-fr lg:grid-flow-col lg:gap-x-8">
              {journey.items.map(({ title, text }, index) => (
                <li key={index} className="relative pl-8 lg:pl-0 lg:pt-8">
                  <span aria-hidden="true" className="absolute left-0 top-2 h-[11px] w-[11px] rounded-full bg-brand-500 ring-4 ring-cream lg:top-0" />
                  <h3 className={`${LABEL} text-ink`}>{title}</h3>
                  <p className="mt-2.5 max-w-[30ch] text-[0.9375rem] leading-[1.6] text-ink-soft">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </Band>
      )}

      {numbers.visible && (
        <Band label={numbers.eyebrow}>
          <div className={SPLIT}>
            <div className="lg:col-span-5">
              <SectionHead eyebrow={numbers.eyebrow} title={numbers.title} lead={numbers.text} />
              <TextLink as={ContentLink} to={numbers.button.link} className="mt-8">
                {numbers.button.label}
              </TextLink>
            </div>
            <ul className="lg:col-span-6 lg:col-start-7">
              {numbers.items.map(({ number, unit, title, text }, index) => (
                <li key={index} className="border-t border-line py-6 first:border-t-0 first:pt-0">
                  <p className="flex items-baseline gap-3">
                    <span className="font-display text-[2.25rem] leading-none text-brand-500">{number}</span>
                    <span className={`${LABEL} text-ink-soft`}>{unit}</span>
                  </p>
                  <h3 className="mt-3 font-sans text-[0.9375rem] font-semibold text-ink">{title}</h3>
                  <p className="mt-1.5 max-w-[48ch] text-[0.9375rem] leading-[1.6] text-ink-soft">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Band>
      )}

      {today.visible && (
        <Band label={today.eyebrow} tone="bg-cream">
          <div className={SPLIT}>
            <div className="lg:col-span-5">
              <SectionHead eyebrow={today.eyebrow} title={today.title} lead={today.text} />
              <TextLink as={ContentLink} to={today.button.link} className="mt-8">
                {today.button.label}
              </TextLink>
            </div>
            <FadeIn className="lg:col-span-6 lg:col-start-7 lg:pt-2">
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-[clamp(2.75rem,8vw,3.5rem)] leading-none text-brand-500">{today.number}</span>
                <span className={`${LABEL} text-ink-soft`}>{today.unit}</span>
              </p>
              <p className={`mt-5 max-w-[52ch] ${BODY}`}>{today.body}</p>
              <p className="mt-8 max-w-[34ch] border-t border-line pt-6 font-display text-[1.375rem] leading-[1.32] text-ink sm:text-[1.5rem]">{today.statement}</p>
            </FadeIn>
          </div>
        </Band>
      )}

      {vision.visible && (
        <Band label={vision.eyebrow}>
          <div className={SPLIT}>
            <SectionHead className="lg:col-span-5" eyebrow={vision.eyebrow} title={vision.title} />
            <FadeIn className={COPY}>
              <Body text={vision.body} />
              <p className={`${LINE} ${QUOTE}`}>{vision.quote}</p>
              <p className={BODY}>{vision.bodyAfter}</p>
            </FadeIn>
          </div>
        </Band>
      )}

      {motto.visible && (
        <Band label={motto.eyebrow} tone="bg-lavender">
          <FadeIn className="mx-auto max-w-3xl text-center">
            <p className="eyebrow text-ink-soft">{motto.eyebrow}</p>
            <h2 className="mx-auto mt-6 max-w-[26ch] font-display text-[clamp(1.875rem,6vw,2.25rem)] leading-[1.15] text-ink lg:text-[clamp(2.25rem,3.4vw,2.75rem)]">
              {motto.title}
            </h2>
            <p className="mx-auto mt-7 max-w-[52ch] text-[1.0625rem] leading-[1.68] text-ink-soft sm:text-lg">{motto.text}</p>
            <p className="mt-12 font-display text-[clamp(2.5rem,9vw,3.25rem)] leading-[1.04] text-ink lg:text-[clamp(3rem,5vw,4.25rem)]">
              <span className="block">{motto.lineOne}</span>
              <span className="block">{motto.lineTwo}</span>
            </p>
          </FadeIn>
        </Band>
      )}

      <section className="relative isolate overflow-hidden bg-cream py-20 sm:py-24 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(52%_62%_at_14%_8%,rgba(251,217,234,0.68),transparent_70%),radial-gradient(46%_60%_at_96%_96%,rgba(231,222,247,0.8),transparent_70%)]"
        />
        <div className={SHELL}>
          <h2 className="max-w-4xl font-display text-[clamp(2.25rem,8vw,3rem)] leading-[1.05] text-ink lg:text-[clamp(2.75rem,5vw,4.25rem)]">
            {closing.title}
            {closing.accent && <span className="text-gradient block pb-1">{closing.accent}</span>}
          </h2>
          <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <ContentLink to={closing.button.link} className={`${BTN_PLUM} ${BTN_LG}`}>
              {closing.button.label}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </ContentLink>
            {closing.secondButton.label && (
              <ContentLink to={closing.secondButton.link} className={`${BTN_OUTLINE} ${BTN_LG}`}>
                {closing.secondButton.label}
              </ContentLink>
            )}
          </div>
        </div>
      </section>
    </StorePage>
  );
};

export default AboutPage;
