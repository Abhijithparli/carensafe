import { ArrowDown, ArrowRight } from "lucide-react";
import StorePage from "../../components/Layout/StorePage";
import Gallery from "../../components/Discover/Gallery";
import ContentLink from "../../components/common/ContentLink";
import FadeIn from "../../components/common/FadeIn";
import { DISCOVER } from "../../content/discover";
import { usePageContent } from "../../hooks/common/useContent";
import { usePageTitle } from "../../hooks/common/usePageTitle";
import { BTN_GHOST_LIGHT, BTN_GRADIENT, BTN_LG, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

// Discover: our pictures and the ideas behind them. Texts and pictures: content/discover.js
const DiscoverPage = () => {
  const { hero, feature, gallery, statement, closing } = usePageContent(DISCOVER);
  usePageTitle("Discover");

  return (
    <StorePage>
      <section className="relative isolate flex min-h-[72vh] items-end overflow-hidden bg-plum-900 text-cream lg:min-h-[74vh]">
        <div className="absolute inset-y-0 right-0 -z-10 w-full lg:w-[58%]">
          <img src={hero.image} alt="" fetchPriority="high" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-plum-900 via-plum-900/60 to-plum-900/25 lg:via-plum-900/25 lg:to-transparent" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-plum-900 via-plum-900/45 to-plum-900/10" />
        <div className={`${CONTAINER} pb-16 pt-32 sm:pb-20 lg:pb-24`}>
          <p className="eyebrow text-blush/85">{hero.eyebrow}</p>
          <h1 className="mt-5 max-w-[13ch] font-display text-[clamp(2.6rem,11vw,3.6rem)] leading-[1.02] lg:text-[clamp(3.6rem,6vw,5.5rem)]">{hero.title}</h1>
          <p className="mt-6 max-w-[42ch] text-[1.0625rem] leading-relaxed text-cream/80 sm:text-lg">{hero.text}</p>
          <ContentLink
            to={hero.button.link}
            className={`group mt-10 inline-flex items-center gap-3 rounded-sm text-sm font-semibold uppercase tracking-[0.14em] underline decoration-cream/30 underline-offset-[10px] transition-colors hover:text-blush ${FOCUS_RING}`}
          >
            {hero.button.label}
            <ArrowDown aria-hidden="true" className="h-4 w-4 transition-transform duration-500 group-hover:translate-y-1" />
          </ContentLink>
        </div>
      </section>

      {feature.visible && (
        <section id="feature" aria-labelledby="feature-title" className="scroll-mt-16 overflow-hidden bg-white py-section">
          <div className={`${CONTAINER} grid items-center gap-10 lg:grid-cols-12 lg:gap-16`}>
            <div className="lg:col-span-7 lg:-ml-[max(0px,calc((100vw-1280px)/2))]">
              <img
                src={feature.image}
                alt={feature.imageDescription}
                loading="lazy"
                className="aspect-[4/3] w-full rounded-card bg-blush/35 object-cover shadow-[0_44px_90px_-46px_rgba(42,22,87,0.5)] lg:aspect-[3/2] lg:rounded-l-none"
              />
            </div>
            <FadeIn className="lg:col-span-5 lg:pl-4">
              <p className="eyebrow text-ink-soft">{feature.eyebrow}</p>
              <h2 id="feature-title" className="display-lg mt-5 max-w-[16ch] text-ink">
                {feature.title}
              </h2>
              <p className="mt-6 max-w-[48ch] text-[1.0625rem] leading-[1.7] text-ink-soft">{feature.text}</p>
              <ContentLink
                to={feature.button.link}
                className={`group mt-9 inline-flex items-center gap-2.5 rounded-sm text-sm font-semibold text-ink underline decoration-plum-800/20 underline-offset-[8px] transition-colors hover:text-brand-500 ${FOCUS_RING}`}
              >
                {feature.button.label}
                <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </ContentLink>
            </FadeIn>
          </div>
        </section>
      )}

      <Gallery {...gallery} />

      {statement.visible && (
        <section aria-label={statement.title} className="bg-cream py-24 lg:py-32">
          <FadeIn className={`${CONTAINER} text-center font-display text-[clamp(1.9rem,7.4vw,2.7rem)] leading-[1.14] text-ink lg:text-[clamp(2.7rem,4.6vw,4.25rem)]`}>
            <p className="mx-auto max-w-4xl">
              {statement.title}
              <span className="text-gradient block pb-1">{statement.accent}</span>
            </p>
          </FadeIn>
        </section>
      )}

      <section className="relative isolate overflow-hidden bg-plum-gradient py-24 text-center text-cream lg:py-32">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 -z-10 h-[26rem] w-[26rem] rounded-full bg-brand-200/45 opacity-25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-24 -z-10 h-[30rem] w-[30rem] rounded-full bg-iris-200/45 opacity-25 blur-3xl" />
        <div className={CONTAINER}>
          <h2 className="mx-auto max-w-[18ch] font-display text-[clamp(2.1rem,8.4vw,2.9rem)] leading-[1.06] lg:text-[clamp(2.9rem,5vw,4.5rem)]">{closing.title}</h2>
          <p className="mx-auto mt-6 max-w-[52ch] text-[1.0625rem] leading-relaxed text-cream/75 sm:text-lg">{closing.text}</p>
          <div className="mt-11 flex flex-wrap items-center justify-center gap-4">
            <ContentLink to={closing.button.link} className={`${BTN_GRADIENT} ${BTN_LG}`}>
              {closing.button.label}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </ContentLink>
            {closing.secondButton.label && (
              <ContentLink to={closing.secondButton.link} className={`${BTN_GHOST_LIGHT} ${BTN_LG}`}>
                {closing.secondButton.label}
              </ContentLink>
            )}
          </div>
        </div>
      </section>
    </StorePage>
  );
};

export default DiscoverPage;
