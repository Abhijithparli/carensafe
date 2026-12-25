import { ArrowRight, Heart } from "lucide-react";
import ContentIcon from "../common/ContentIcon";
import ContentLink from "../common/ContentLink";
import FadeIn from "../common/FadeIn";
import SectionHead from "../common/SectionHead";
import { usePageContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_GRADIENT, BTN_LG, BTN_OUTLINE, CARD_SURFACE, CONTAINER } from "../../constants/customerTheme";

const Partner = ({ eyebrow, title, text, button, secondButton, cardTitle, cardText, cardNote, cardAccent }) => (
  <div className="surface mt-10 grid items-center gap-10 rounded-panel p-8 first:mt-0 sm:p-12 lg:grid-cols-2 lg:gap-16">
    <div>
      <p className="eyebrow text-ink-soft">{eyebrow}</p>
      <h3 className="display-md mt-3 text-ink">{title}</h3>
      <p className="mt-4 max-w-lg text-ink-soft">{text}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ContentLink to={button.link} className={`${BTN_GRADIENT} ${BTN_LG}`}>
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
    <div className="rounded-card bg-brand-gradient-soft p-6 sm:p-8">
      <p className="flex items-start gap-3 font-display text-2xl leading-snug text-ink">
        <Heart aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 fill-current text-brand-500" />
        <span>{cardTitle}</span>
      </p>
      <p className="mt-5 leading-relaxed text-ink-soft">{cardText}</p>
      <p className="mt-3 text-ink">{cardNote}</p>
      <p className="mt-6 font-display text-xl text-brand-700">{cardAccent}</p>
    </div>
  </div>
);

const CommitmentSection = () => {
  const { commitment, partner } = usePageContent(HOME);
  if (!commitment.visible && !partner.visible) return null;
  const { eyebrow, title, text, items } = commitment;
  return (
    <section id="commitment" aria-label={eyebrow} className="relative overflow-hidden bg-lavender py-section">
      <div className={CONTAINER}>
        {commitment.visible && (
          <>
            <SectionHead number="10" eyebrow={eyebrow} title={title} lead={text} />
            <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((item, index) => (
                <li key={index}>
                  <FadeIn delay={index * 0.08} className="h-full">
                    <div className={`${CARD_SURFACE} surface-lift flex h-full flex-col p-6`}>
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lavender text-iris-600">
                        <ContentIcon name={item.icon} className="h-5 w-5" />
                      </span>
                      <h3 className="mt-5 font-display text-2xl leading-snug text-ink">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.text}</p>
                    </div>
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
