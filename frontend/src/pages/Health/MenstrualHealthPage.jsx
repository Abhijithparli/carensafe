import { ArrowDown, ArrowRight } from "lucide-react";
import StorePage from "../../components/Layout/StorePage";
import CycleCalculator from "../../components/Health/CycleCalculator";
import CycleWheel from "../../components/Health/CycleWheel";
import GuideList from "../../components/Health/GuideList";
import MythList from "../../components/Health/MythList";
import ContentLink from "../../components/common/ContentLink";
import FadeIn from "../../components/common/FadeIn";
import Portrait from "../../components/common/Portrait";
import SectionHead from "../../components/common/SectionHead";
import StoryHero from "../../components/common/StoryHero";
import TextLink from "../../components/common/TextLink";
import { HEALTH } from "../../content/health";
import { usePageContent } from "../../hooks/common/useContent";
import { usePageTitle } from "../../hooks/common/usePageTitle";
import { BTN_LG, BTN_PLUM, CONTAINER } from "../../constants/customerTheme";

const LABEL = "font-sans text-[0.6875rem] font-bold uppercase tracking-[0.16em]";
const BODY = "text-[0.9375rem] leading-[1.7] text-ink-soft";

const Section = ({ id, tone = "bg-white", children }) => (
  <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-16 py-section ${tone}`}>
    <div className={CONTAINER}>{children}</div>
  </section>
);

// Menstrual Health. Texts and pictures: content/health.js, the guides: content/articles.js
const MenstrualHealthPage = () => {
  const { hero, normal, cycle, typical, habits, everyday, myths, help, together, shop, notes } = usePageContent(HEALTH);
  usePageTitle("Menstrual Health");

  return (
    <StorePage>
      <StoryHero {...hero}>
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
          <ContentLink to={hero.button.link} className={`${BTN_PLUM} ${BTN_LG}`}>
            {hero.button.label}
            <ArrowDown aria-hidden="true" className="h-4 w-4" />
          </ContentLink>
          {hero.secondButton.label && (
            <TextLink as={ContentLink} to={hero.secondButton.link}>
              {hero.secondButton.label}
            </TextLink>
          )}
        </div>
        <p className="mt-8 max-w-[46ch] text-xs leading-relaxed text-ink-soft">{notes.disclaimer}</p>
      </StoryHero>

      {normal.visible && (
        <Section id="normal">
          <SectionHead id="normal-title" eyebrow={normal.eyebrow} title={normal.title} lead={normal.text} />
          <FadeIn className="mt-16 border-t border-plum-800/10 pt-14 font-display text-[clamp(1.85rem,7vw,2.6rem)] leading-[1.16] text-ink sm:mt-20 sm:pt-16 lg:text-[clamp(2.6rem,4.4vw,4rem)]">
            <p>{normal.lineOne}</p>
            <p>{normal.lineTwo}</p>
            <p className="text-gradient pb-1">{normal.accent}</p>
          </FadeIn>
        </Section>
      )}

      {cycle.visible && (
        <Section id="cycle" tone="bg-cream">
          <SectionHead id="cycle-title" eyebrow={cycle.eyebrow} title={cycle.title} lead={cycle.text} />
          {cycle.phases.length > 0 && <CycleWheel phases={cycle.phases} noticeLabel={cycle.noticeLabel} />}
          <p className="mt-14 max-w-[70ch] border-l-2 border-brand-200 pl-5 text-[0.875rem] leading-[1.7] text-ink-soft">{cycle.note}</p>
        </Section>
      )}

      <div className="bg-white pt-18 sm:pt-24 lg:pt-28">
        <div className={CONTAINER}>
          <CycleCalculator />
        </div>
      </div>

      {typical.visible && (
        <Section id="typical">
          <SectionHead id="typical-title" eyebrow={typical.eyebrow} title={typical.title} lead={typical.text} />
          <dl className="mt-14 border-t border-plum-800/10">
            {typical.items.map(({ title, value, text }, index) => (
              <div
                key={index}
                className="grid gap-x-8 gap-y-3 border-b border-plum-800/10 py-7 md:grid-cols-[minmax(0,9rem)_minmax(0,14rem)_1fr] md:items-baseline"
              >
                <dt className={`${LABEL} text-ink-soft`}>{title}</dt>
                <dd className="font-display text-[1.375rem] leading-tight text-ink sm:text-2xl">{value}</dd>
                <dd className={`max-w-[62ch] ${BODY}`}>{text}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {habits.visible && (
        <Section id="habits" tone="bg-cream">
          <SectionHead id="habits-title" eyebrow={habits.eyebrow} title={habits.title} />
          <ol className="mt-14 grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
            {habits.items.map(({ title, text }, index) => (
              <li key={index} className="border-t border-plum-800/12 pt-5">
                <p className="font-display text-[1.75rem] leading-none text-brand-500">{String(index + 1).padStart(2, "0")}</p>
                <h3 className={`mt-4 text-ink ${LABEL}`}>{title}</h3>
                <p className={`mt-3 max-w-[42ch] ${BODY}`}>{text}</p>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {everyday.visible && (
        <Section id="everyday" tone="bg-lavender">
          <SectionHead id="everyday-title" eyebrow={everyday.eyebrow} title={everyday.title} lead={everyday.text} />
          <ul className="mt-14 grid gap-10 lg:mt-16 lg:grid-cols-3 lg:gap-8">
            {everyday.items.map(({ label, image, imageDescription, title, text }, index) => (
              <li key={index} className="mx-auto w-full max-w-md lg:max-w-none">
                <img
                  src={image}
                  alt={imageDescription}
                  loading="lazy"
                  className="aspect-[4/5] w-full rounded-[20px] object-cover shadow-[0_26px_54px_-32px_rgba(42,22,87,0.36)]"
                />
                <p className={`mt-6 text-brand-600 ${LABEL}`}>{label}</p>
                <h3 className="mt-3 font-display text-[1.375rem] leading-snug text-ink">{title}</h3>
                <p className={`mt-3 max-w-[46ch] ${BODY}`}>{text}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {myths.visible && (
        <Section id="myths">
          <SectionHead id="myths-title" eyebrow={myths.eyebrow} title={myths.title} lead={myths.text} />
          <MythList items={myths.items} mythLabel={myths.mythLabel} factLabel={myths.factLabel} />
        </Section>
      )}

      {help.visible && (
        <Section id="help" tone="bg-cream">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-20">
            <SectionHead id="help-title" eyebrow={help.eyebrow} title={help.title} lead={help.text} />
            <div>
              <h3 className={`text-ink-soft ${LABEL}`}>{help.listTitle}</h3>
              <ul className="mt-5 border-t border-plum-800/10">
                {help.items.map((text, index) => (
                  <li key={index} className="flex gap-4 border-b border-plum-800/10 py-4">
                    <span aria-hidden="true" className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                    <span className={`max-w-[62ch] ${BODY}`}>{text}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-8 max-w-[62ch] font-display text-[1.375rem] leading-snug text-ink sm:text-[1.625rem]">{help.note}</p>
              <TextLink as={ContentLink} to={help.button.link} className="mt-8">
                {help.button.label}
              </TextLink>
            </div>
          </div>
        </Section>
      )}

      {together.visible && (
        <Section id="together" tone="bg-plum-800 text-cream">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <SectionHead id="together-title" tone="dark" eyebrow={together.eyebrow} title={together.title} lead={together.text} />
              <div className="mt-12 border-t border-cream/20 pt-10 font-display text-[clamp(1.75rem,6vw,2.4rem)] leading-[1.14] lg:text-[clamp(2.2rem,3.4vw,3.1rem)]">
                <p>{together.lineOne}</p>
                <p className="text-gradient-light pb-1">{together.lineTwo}</p>
              </div>
            </div>
            <figure className="lg:col-span-5 lg:ml-auto lg:w-full lg:max-w-[26rem]">
              <Portrait src={together.image} alt={together.imageDescription} shape="aspect-square" />
            </figure>
          </div>
        </Section>
      )}

      <GuideList />

      <section aria-label={shop.eyebrow} className="bg-cream py-14 sm:py-16 lg:py-20">
        <div className={CONTAINER}>
          {shop.visible && (
            <div className="mb-12 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
              <div>
                <p className={`text-brand-600 ${LABEL}`}>{shop.eyebrow}</p>
                <h2 className="mt-4 font-display text-[1.75rem] leading-snug text-ink sm:text-[2rem]">{shop.title}</h2>
                <p className={`mt-3 max-w-[48ch] ${BODY}`}>{shop.text}</p>
              </div>
              <ContentLink to={shop.button.link} className={`${BTN_PLUM} ${BTN_LG} self-start lg:self-auto`}>
                {shop.button.label}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </ContentLink>
            </div>
          )}
          <div className="space-y-2 border-t border-plum-800/10 pt-8 text-xs leading-relaxed text-ink-soft">
            <p className="font-semibold text-ink">{notes.advice}</p>
            <p>{notes.disclaimer}</p>
            <p className="max-w-[90ch]">Sources: {notes.sources}</p>
          </div>
        </div>
      </section>
    </StorePage>
  );
};

export default MenstrualHealthPage;
