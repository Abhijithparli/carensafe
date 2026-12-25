import { ArrowRight, Check, Heart, Lock, Mail, Phone } from "lucide-react";
import ContentIcon from "../common/ContentIcon";
import ContentLink from "../common/ContentLink";
import FadeIn from "../common/FadeIn";
import RuleEyebrow from "../common/RuleEyebrow";
import SectionHead from "../common/SectionHead";
import { useContent, usePageContent } from "../../hooks/common/useContent";
import { useShippingOfferData } from "../../hooks/Store/StoreHooks";
import { phoneHref } from "../../utils/content";
import { formatPrice } from "../../utils/product";
import { offerSentence } from "../../utils/shippingOffer";
import { HOME } from "../../content/home";
import { SITE } from "../../content/site";
import { BTN_LG, BTN_OUTLINE, BTN_PLUM, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

// "Straight talk": the pad cut open, so you see what is in it
const OpenPad = () => (
  <img
    src="/brand/art/pad-open-wide.webp"
    alt=""
    loading="lazy"
    className="my-auto w-full pt-6 drop-shadow-[0_14px_16px_rgba(42,22,87,0.2)]"
  />
);

// "Clear delivery": the live charge from Admin › Settings, as it stands in the checkout
const DeliveryCharge = () => {
  const offer = useShippingOfferData();
  if (!offer) return null;
  return (
    <div className="mt-auto pt-7">
      <div className="rounded-2xl bg-white px-5 py-4 shadow-card">
        <p className="flex items-baseline justify-between gap-4">
          <span className="text-[0.9375rem] text-ink-soft">Delivery charge</span>
          <span className="font-display text-2xl text-ink">{offer.shippingFee > 0 ? formatPrice(offer.shippingFee) : "Free"}</span>
        </p>
        <p className="mt-3 flex gap-2 border-t border-line pt-3 text-sm leading-snug text-ink-soft">
          <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
          <span>{offerSentence(offer)}</span>
        </p>
      </div>
    </div>
  );
};

// "Private by default": a month with five marked days behind a lock
const LockedMonth = () => (
  <div aria-hidden="true" className="relative mt-auto pt-7">
    <div className="grid grid-cols-7 gap-1.5 rounded-2xl bg-white/70 p-3.5 sm:gap-2">
      {Array.from({ length: 21 }, (_, day) => (
        <span key={day} className={`h-7 rounded-lg ${day > 7 && day < 13 ? "bg-brand-400" : "bg-white"}`} />
      ))}
    </div>
    <span className="absolute -bottom-3 right-4 grid h-14 w-14 place-items-center rounded-full bg-plum-800 text-cream shadow-card">
      <Lock className="h-6 w-6" />
    </span>
  </div>
);

// "A person answers": the number to call and the address to write to
const CallUs = () => {
  const { phone, hours, email } = useContent(SITE, "brand");
  return (
    <div className="mt-auto pt-7">
      <a href={phoneHref(phone)} className={`group flex items-center gap-4 rounded-2xl bg-lavender p-4 transition-colors hover:bg-iris-100 sm:gap-5 sm:p-5 ${FOCUS_RING}`}>
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-gradient text-white transition-transform duration-500 ease-glide group-hover:rotate-12">
          <Phone aria-hidden="true" className="h-6 w-6" />
        </span>
        <span>
          <span className="block font-display whitespace-nowrap text-xl leading-tight text-ink lg:text-[1.75rem]">{phone}</span>
          <span className="mt-1 block text-balance text-sm text-ink-soft">{hours}</span>
        </span>
      </a>
      <a
        href={`mailto:${email}`}
        className={`mt-3 inline-flex min-h-10 items-center gap-2.5 rounded-lg text-[0.9375rem] font-semibold text-brand-700 underline-offset-4 hover:underline ${FOCUS_RING}`}
      >
        <Mail aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span className="break-all">{email}</span>
      </a>
    </div>
  );
};

// What a tile shows goes with its icon, so entries can be reordered or added in the website editor
const VISUALS = { shield: OpenPad, truck: DeliveryCharge, lock: LockedMonth, phone: CallUs };
// Wide, narrow / narrow, wide
const TILES = ["bg-white lg:col-span-7", "bg-iris-200/80 lg:col-span-5", "bg-brand-200/75 lg:col-span-5", "bg-white lg:col-span-7"];

const PromiseTile = ({ icon, title, text }) => {
  const Visual = VISUALS[icon];
  return (
    <div className="flex h-full flex-col overflow-hidden p-6 sm:p-7 lg:min-h-[20rem] lg:p-8">
      <h3 className="font-display text-[1.75rem] leading-tight text-ink lg:text-[2rem]">{title}</h3>
      <p className="mt-2 max-w-[48ch] text-pretty text-[0.9375rem] leading-relaxed text-ink-soft lg:text-base">{text}</p>
      {Visual ? <Visual /> : <ContentIcon name={icon} className="mt-auto h-16 w-16 pt-6 text-brand-500" />}
    </div>
  );
};

// The picture runs to the top, right and lower edge of the panel (our photo of her is cropped there)
const Partner = ({ eyebrow, title, text, button, secondButton, image, imageDescription, cardTitle, cardText, cardNote, cardAccent }) => (
  <div className="mt-4 overflow-hidden rounded-[22px] bg-white first:mt-0 lg:mt-5">
    <div className="relative bg-linear-to-r from-iris-100 to-brand-200">
      {image && (
        <img
          src={image}
          alt={imageDescription}
          loading="lazy"
          className="aspect-[5/4] w-full object-cover object-top sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[48%] lg:object-right-top"
        />
      )}
      <div className="relative bg-iris-100 p-7 sm:p-10 lg:flex lg:w-[52%] lg:flex-col lg:justify-center lg:bg-transparent lg:px-9 lg:py-8 xl:min-h-[29rem] xl:p-12">
        <RuleEyebrow>{eyebrow}</RuleEyebrow>
        <h3 className="mt-5 text-balance font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.06] text-ink">{title}</h3>
        <p className="mt-5 max-w-[46ch] text-[1.0625rem] leading-relaxed text-ink-soft">{text}</p>
        <div className="mt-8 flex flex-wrap gap-3">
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
    </div>
    <div className="grid gap-x-12 gap-y-3 p-7 sm:px-10 md:grid-cols-[auto_1fr] md:items-center lg:grid-cols-[auto_1fr_auto] lg:px-12 lg:py-8">
      <p className="flex items-center gap-2.5 font-display text-2xl text-ink">
        <Heart aria-hidden="true" className="h-5 w-5 shrink-0 fill-current text-brand-500" />
        <span>{cardTitle}</span>
      </p>
      <p className="max-w-[56ch] text-[0.9375rem] leading-relaxed text-ink-soft">{cardText}</p>
      <p className="mt-2 md:col-start-2 lg:col-start-auto lg:mt-0">
        <span className="block text-[0.9375rem] font-semibold text-ink">{cardNote}</span>
        <span className="mt-0.5 block font-display text-lg text-brand-700">{cardAccent}</span>
      </p>
    </div>
  </div>
);

const CommitmentSection = () => {
  const { commitment, partner } = usePageContent(HOME);
  if (!commitment.visible && !partner.visible) return null;
  const { eyebrow, title, text, items } = commitment;
  return (
    <section id="commitment" aria-label={eyebrow} className="relative overflow-hidden bg-cream bg-[linear-gradient(rgba(251,217,234,0.6),rgba(240,234,252,0.7))] py-16 lg:py-24">
      <div className={CONTAINER}>
        {commitment.visible && (
          <>
            <SectionHead number="10" eyebrow={eyebrow} title={title} lead={text} className="max-w-3xl text-balance" />
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-12 lg:gap-5">
              {items.map((item, index) => (
                <li key={index} className={`overflow-hidden rounded-[22px] ${TILES[index % TILES.length]}`}>
                  <FadeIn delay={(index % 2) * 0.08} className="h-full">
                    <PromiseTile {...item} />
                  </FadeIn>
                </li>
              ))}
            </ul>
          </>
        )}
        {partner.visible && <Partner {...partner} />}
      </div>
    </section>
  );
};

export default CommitmentSection;
