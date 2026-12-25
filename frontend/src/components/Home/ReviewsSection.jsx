import { ArrowRight } from "lucide-react";
import ContentLink from "../common/ContentLink";
import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_GRADIENT, BTN_LG, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

// There is no reviews feature yet, so nothing is claimed here
const ReviewsSection = () => {
  const { visible, eyebrow, title, text, cardTitle, cardText, linkText, link, closing, button } = useContent(HOME, "reviews");
  if (!visible) return null;
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="relative overflow-hidden bg-blush/55 py-section">
      <div className={CONTAINER}>
        <SectionHead id="reviews-title" align="center" number="08" eyebrow={eyebrow} title={title} lead={text} />
        <div className="glass mx-auto mt-12 max-w-xl rounded-card px-8 py-10 text-center">
          <p className="font-display text-2xl leading-snug text-plum-800">{cardTitle}</p>
          <p className="mx-auto mt-4 max-w-md text-[0.9375rem] leading-relaxed text-ink-soft">{cardText}</p>
          <p className="mt-6 text-sm text-ink-soft">
            {linkText}{" "}
            <ContentLink to={link.link} className={`rounded-sm font-semibold text-brand-700 underline-offset-4 hover:underline ${FOCUS_RING}`}>
              {link.label}
            </ContentLink>
          </p>
        </div>
        <div className="mt-16 text-center">
          <h3 className="display-md text-ink">{closing}</h3>
          <ContentLink to={button.link} className={`${BTN_GRADIENT} ${BTN_LG} mt-6`}>
            {button.label}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </ContentLink>
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
