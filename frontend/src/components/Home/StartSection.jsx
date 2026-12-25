import { ArrowRight, Phone } from "lucide-react";
import Accordion from "../common/Accordion";
import ContentLink from "../common/ContentLink";
import RuleEyebrow from "../common/RuleEyebrow";
import SectionHead from "../common/SectionHead";
import { useShippingOfferData } from "../../hooks/Store/StoreHooks";
import { useContent } from "../../hooks/common/useContent";
import { offerBarLabel } from "../../utils/shippingOffer";
import { phoneHref } from "../../utils/content";
import { HOME } from "../../content/home";
import { SITE } from "../../content/site";
import { BTN_GHOST_LIGHT, BTN_GRADIENT, BTN_LG, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

export const FaqSection = () => {
  const { visible, eyebrow, title, items } = useContent(HOME, "faq");
  if (!visible) return null;
  return (
    <section aria-labelledby="faq-title" className="bg-white py-section">
      <div className={`${CONTAINER} grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16`}>
        <SectionHead id="faq-title" eyebrow={eyebrow} title={title} />
        <Accordion items={items.map(({ question, answer }) => ({ title: question, text: answer }))} />
      </div>
    </section>
  );
};

export const StartSection = () => {
  const { visible, eyebrow, title, accent, text, button, secondButton, image, imageDescription, offerLabel } = useContent(HOME, "closing");
  const { phone, hours } = useContent(SITE, "brand");
  const offer = offerBarLabel(useShippingOfferData());
  if (!visible) return null;
  return (
    <section id="start" aria-labelledby="start-title" className="relative overflow-hidden bg-cream py-18 sm:py-24 lg:py-28">
      <div className={CONTAINER}>
        <div className="relative overflow-hidden rounded-panel bg-plum-800 bg-[radial-gradient(60%_70%_at_4%_0%,rgba(233,79,155,0.36),transparent_62%),radial-gradient(52%_60%_at_96%_92%,rgba(154,109,232,0.36),transparent_68%)] text-cream shadow-card">
          <div className="grid items-center gap-10 p-8 sm:p-12 lg:grid-cols-12 lg:gap-6 lg:p-16">
            <div className="lg:col-span-6">
              <RuleEyebrow tone="dark">{eyebrow}</RuleEyebrow>
              <h2 id="start-title" className="mt-6 font-display text-[clamp(2.5rem,9vw,3.25rem)] leading-[1.02] lg:text-[clamp(3rem,4.4vw,4rem)]">
                {title}
                {accent && <span className="text-gradient-light block pb-1">{accent}</span>}
              </h2>
              <p className="mt-7 max-w-md text-lg leading-relaxed text-cream/75">{text}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <ContentLink to={button.link} className={`${BTN_GRADIENT} ${BTN_LG}`}>
                  {button.label}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </ContentLink>
                {secondButton.label && (
                  <ContentLink to={secondButton.link} className={`${BTN_GHOST_LIGHT} ${BTN_LG}`}>
                    {secondButton.label}
                  </ContentLink>
                )}
              </div>
              <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-cream/60">
                <Phone aria-hidden="true" className="h-3.5 w-3.5" />
                <a href={phoneHref(phone)} className={`rounded-sm hover:text-cream ${FOCUS_RING}`}>
                  {phone}
                </a>
                <span aria-hidden="true" className="text-cream/25">
                  ·
                </span>
                <span>{hours}</span>
              </p>
            </div>
            <div className="relative lg:col-span-6">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[85%] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/30 blur-3xl"
              />
              <img src={image} alt={imageDescription} loading="lazy" className="relative mx-auto w-full max-w-lg rounded-card object-contain drop-shadow-2xl lg:max-w-none" />
            </div>
          </div>
          {offer && (
            <div className="border-t border-cream/10 bg-plum-900/40 px-8 py-5 sm:px-12 lg:px-16">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-blush/70">{offerLabel}</span>
                <span className="glass-dark rounded-full px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-cream/80">{offer}</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
