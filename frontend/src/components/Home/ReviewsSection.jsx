import { ArrowRight, Quote } from "lucide-react";
import ContentLink from "../common/ContentLink";
import FadeIn from "../common/FadeIn";
import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { SAMPLE_REVIEWS } from "../../content/sampleReviews";
import { BTN_LG, BTN_PLUM, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

// There is no reviews feature yet: customers see the "still on their way" card, samples only show on the dev server
const REVIEWS = import.meta.env.DEV ? SAMPLE_REVIEWS : [];

const AVATARS = ["bg-tint-320", "bg-iris-200", "bg-tint-280", "bg-tint-350"];

// Phones: a row to swipe. From sm up: two columns, the right one set lower
const ReviewCards = ({ reviews }) => (
  <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-12">
    {reviews.map(({ text, name, detail }, index) => (
      <li key={index} className="w-[82%] shrink-0 snap-start sm:w-auto sm:even:translate-y-12">
        <figure className="flex h-full flex-col rounded-[22px] bg-white p-6 shadow-card lg:p-7">
          <div className="flex items-start justify-between">
            <Quote aria-hidden="true" className="h-7 w-7 fill-current text-brand-300" />
            <span className="rounded-full border border-dashed border-ink-faint px-2.5 py-0.5 text-xs font-semibold text-ink-soft">Sample</span>
          </div>
          <blockquote className="mt-5 font-display text-xl leading-snug text-ink">{text}</blockquote>
          <figcaption className="mt-auto flex items-center gap-3 pt-7">
            <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-lg text-plum-800 ${AVATARS[index % AVATARS.length]}`}>
              {name.charAt(0)}
            </span>
            <span>
              <span className="block text-[0.9375rem] font-bold leading-tight text-ink">{name}</span>
              <span className="mt-0.5 block text-sm text-ink-soft">{detail}</span>
            </span>
          </figcaption>
        </figure>
      </li>
    ))}
  </ul>
);

const NoReviewsYet = ({ title, text }) => (
  <div className="relative overflow-hidden rounded-[28px] bg-white p-8 shadow-card sm:p-12 lg:p-14">
    <Quote aria-hidden="true" className="absolute right-6 top-6 h-20 w-20 fill-current stroke-0 text-blush lg:right-10 lg:top-10 lg:h-32 lg:w-32" />
    <p className="relative mt-20 max-w-[16ch] font-display text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.1] text-ink lg:mt-28">{title}</p>
    <p className="relative mt-5 max-w-[46ch] text-[1.0625rem] leading-relaxed text-ink-soft">{text}</p>
  </div>
);

const ReviewsSection = () => {
  const { visible, eyebrow, title, text, cardTitle, cardText, linkText, link, closing, button } = useContent(HOME, "reviews");
  if (!visible) return null;
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="relative overflow-hidden bg-blush/55 py-16 lg:py-24">
      <div className={`${CONTAINER} grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16`}>
        <div className="contents lg:block">
          <SectionHead id="reviews-title" number="08" eyebrow={eyebrow} title={title} lead={text} className="max-w-3xl text-balance" />
          <div className="order-last border-brand-200 lg:mt-10 lg:border-t lg:pt-8">
            <h3 className="font-display text-2xl leading-tight text-ink">{closing}</h3>
            <ContentLink to={button.link} className={`${BTN_PLUM} ${BTN_LG} mt-5`}>
              {button.label}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </ContentLink>
            <p className="mt-6 text-[0.9375rem] text-ink-soft">
              {linkText}{" "}
              <ContentLink to={link.link} className={`rounded-sm font-semibold text-brand-700 underline-offset-4 hover:underline ${FOCUS_RING}`}>
                {link.label}
              </ContentLink>
            </p>
          </div>
        </div>
        <FadeIn className="min-w-0">{REVIEWS.length > 0 ? <ReviewCards reviews={REVIEWS} /> : <NoReviewsYet title={cardTitle} text={cardText} />}</FadeIn>
      </div>
    </section>
  );
};

export default ReviewsSection;
