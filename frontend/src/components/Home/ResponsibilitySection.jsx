import { ArrowRight } from "lucide-react";
import ContentLink from "../common/ContentLink";
import FadeIn from "../common/FadeIn";
import RuleEyebrow from "../common/RuleEyebrow";
import { useContent } from "../../hooks/common/useContent";
import { isCutout } from "../../utils/picture";
import { HOME } from "../../content/home";
import { BTN_LG, BTN_PLUM, CONTAINER } from "../../constants/customerTheme";

// Speech bubbles are set in and out a little, like a chat
const OFFSETS = ["", "md:ml-8", "md:ml-3"];

// A cut-out person stands on the card below, in front of an arch; any other picture fills a frame
const Speaker = ({ src, alt }) =>
  isCutout(src) ? (
    <div className="relative mx-auto -mb-7 w-full max-w-[26rem] lg:max-w-none">
      <div aria-hidden="true" className="absolute inset-x-[9%] bottom-0 top-[9%] rounded-t-full bg-linear-to-b from-brand-200 to-iris-200" />
      <img src={src} alt={alt} loading="lazy" className="relative w-full" />
    </div>
  ) : (
    <img src={src} alt={alt} loading="lazy" className="mb-8 aspect-square w-full rounded-[22px] object-cover" />
  );

const Bubble = ({ label, title, text }) => (
  <div className="relative rounded-[22px] bg-white p-5 shadow-card lg:px-6">
    {/* The tail: towards her, who stands below on phones and to the left from md up */}
    <span aria-hidden="true" className="absolute -bottom-2 left-9 h-5 w-5 rotate-45 rounded-[4px] bg-white md:-left-2 md:bottom-8" />
    <p className="relative text-xs font-bold uppercase tracking-[0.18em] text-brand-600">{label}</p>
    <h3 className="relative mt-2 font-display text-2xl leading-tight text-ink">{title}</h3>
    <p className="relative mt-1.5 text-[0.9375rem] leading-relaxed text-ink-soft">{text}</p>
  </div>
);

const ResponsibilitySection = () => {
  const content = useContent(HOME, "responsibility");
  const { visible, eyebrow, title, accent, titleEnd, text, image, imageDescription, items, note, statement, statementText, dateLabel, dateTitle, dateText, button } = content;
  if (!visible) return null;
  return (
    <section id="responsibility" aria-labelledby="responsibility-title" className="relative scroll-mt-16 overflow-hidden bg-lavender py-16 lg:py-24">
      <div className={CONTAINER}>
        <div className="grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-x-6 xl:gap-x-10">
          <div className="md:col-span-2 lg:col-span-1 lg:self-center lg:pb-10">
            <RuleEyebrow>{eyebrow}</RuleEyebrow>
            <h2 id="responsibility-title" className="mt-6 font-display text-[clamp(2.375rem,9vw,3.25rem)] leading-[1.04] text-ink lg:text-[clamp(2.5rem,3.8vw,3.5rem)]">
              {title} <span className="text-gradient pb-1">{accent}</span> {titleEnd}
            </h2>
            <p className="mt-6 max-w-[54ch] text-[1.0625rem] leading-[1.65] text-ink-soft sm:text-lg">{text}</p>
            <p className="mt-6 max-w-[46ch] border-l-2 border-brand-300 pl-4 text-sm leading-relaxed text-ink-soft">{note}</p>
          </div>
          <div className="order-last self-end md:order-none">
            <Speaker src={image} alt={imageDescription} />
          </div>
          <ul className="space-y-5 md:self-center md:pb-10">
            {items.map((item, index) => (
              <li key={index} className={OFFSETS[index % OFFSETS.length]}>
                <FadeIn delay={index * 0.12}>
                  <Bubble {...item} />
                </FadeIn>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative grid gap-8 rounded-[28px] bg-white p-7 shadow-card sm:p-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-14 lg:p-12">
          <div>
            <p className="text-balance font-display text-[clamp(1.875rem,4.4vw,2.5rem)] leading-[1.1] text-ink">{statement}</p>
            <p className="mt-4 font-display text-xl text-brand-600 lg:text-2xl">{statementText}</p>
          </div>
          <div className="border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-gradient font-display text-2xl">{dateLabel}</span>
              <span className="text-sm font-bold text-ink">{dateTitle}</span>
            </p>
            <p className="mt-2 max-w-[40ch] text-balance text-[1.0625rem] leading-relaxed text-ink-soft">{dateText}</p>
            <ContentLink to={button.link} className={`${BTN_PLUM} ${BTN_LG} mt-6`}>
              {button.label}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </ContentLink>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ResponsibilitySection;
