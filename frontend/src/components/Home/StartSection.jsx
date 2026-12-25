import { ArrowRight, Phone, Truck } from "lucide-react";
import Accordion from "../common/Accordion";
import ContentLink from "../common/ContentLink";
import FadeIn from "../common/FadeIn";
import SectionHead from "../common/SectionHead";
import { useShippingOfferData } from "../../hooks/Store/StoreHooks";
import { useContent } from "../../hooks/common/useContent";
import { offerSentence } from "../../utils/shippingOffer";
import { phoneHref } from "../../utils/content";
import { isCutout } from "../../utils/picture";
import { HOME } from "../../content/home";
import { SITE } from "../../content/site";
import { BTN_LG, BTN_OUTLINE, BTN_PLUM, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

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

// Short fact beside the packs
const Note = ({ icon: Icon, label, className = "", children }) => (
  <div className={`flex items-start gap-3.5 xl:flex-col xl:gap-4 ${className}`}>
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-brand-600">
      <Icon aria-hidden="true" className="h-5 w-5" />
    </span>
    <div>
      <p className="text-sm font-semibold text-ink-soft">{label}</p>
      {children}
    </div>
  </div>
);

export const StartSection = () => {
  const { visible, eyebrow, title, accent, text, button, secondButton, image, imageDescription, offerLabel } = useContent(HOME, "closing");
  const { phone, hours } = useContent(SITE, "brand");
  const offer = useShippingOfferData();
  if (!visible) return null;
  return (
    <section id="start" aria-labelledby="start-title" className="relative overflow-hidden bg-cream pt-16 lg:pt-24">
      <div className={`${CONTAINER} text-center`}>
        <p className="eyebrow text-ink-soft">{eyebrow}</p>
        <h2 id="start-title" className="mt-5 font-display text-[clamp(2.5rem,10vw,3.5rem)] leading-[1.02] text-ink lg:text-[clamp(3.5rem,5.4vw,5rem)]">
          {title}
          {accent && <span className="text-gradient block pb-1">{accent}</span>}
        </h2>
        <p className="mx-auto mt-5 max-w-[46ch] text-balance text-lg leading-relaxed text-ink-soft">{text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ContentLink to={button.link} className={`${BTN_PLUM} ${BTN_LG}`}>
            {button.label}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </ContentLink>
          {secondButton.label && (
            <ContentLink to={secondButton.link} className={`${BTN_OUTLINE} ${BTN_LG}`}>
              {secondButton.label}
            </ContentLink>
          )}
        </div>
      </div>

      <div className="relative mt-10 lg:mt-12">
        {/* The hill the packs stand on, wider than the screen */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 top-[7rem] w-[190%] -translate-x-1/2 rounded-t-[50%_9rem] bg-linear-to-b from-brand-200 to-lavender sm:top-[11rem] sm:w-[130%] xl:top-[6.5rem] xl:w-[150%] xl:rounded-t-[50%_9rem]"
        />
        <div className={`${CONTAINER} relative grid gap-x-8 gap-y-8 pb-14 sm:grid-cols-2 lg:max-w-4xl lg:pb-16 xl:max-w-[1280px] xl:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)_minmax(0,1fr)] xl:items-end xl:gap-x-10`}>
          <FadeIn className="sm:col-span-2 xl:order-2 xl:col-span-1">
            <img
              src={image}
              alt={imageDescription}
              loading="lazy"
              className={`mx-auto w-full max-w-2xl xl:max-w-none ${isCutout(image) ? "drop-shadow-[0_28px_28px_rgba(42,22,87,0.28)]" : "rounded-[28px]"}`}
            />
          </FadeIn>
          {offer && (
            <Note icon={Truck} label={offerLabel} className="xl:order-1 xl:pb-4">
              <p className="mt-1 text-pretty font-display text-lg leading-snug text-ink">{offerSentence(offer)}</p>
            </Note>
          )}
          <Note icon={Phone} label={hours} className="xl:order-3 xl:col-start-3 xl:pb-4">
            <a href={phoneHref(phone)} className={`mt-1 inline-block whitespace-nowrap rounded-sm font-display text-xl text-ink underline-offset-4 hover:underline ${FOCUS_RING}`}>
              {phone}
            </a>
          </Note>
        </div>
      </div>
    </section>
  );
};
