import Accordion from "../common/Accordion";
import ContentIcon from "../common/ContentIcon";
import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { isCutout } from "../../utils/picture";
import { HOME } from "../../content/home";
import { SHELL } from "../../constants/customerTheme";

// How we work: the promises and a photo beside them, on the pink field
export const PromiseSection = () => {
  const { visible, title, items, image, imageDescription } = useContent(HOME, "promises");
  if (!visible) return null;
  return (
    <section aria-labelledby="promises-title" className="overflow-hidden bg-field-pink text-white">
      <div className="mx-auto grid max-w-[1920px] lg:grid-cols-2">
        <div className="px-5 pb-12 pt-16 sm:px-8 lg:py-24 lg:pl-12 lg:pr-10 2xl:pl-24">
          <SectionHead id="promises-title" tone="dark" title={title} />
          <ul className="mt-10">
            {items.map(({ icon, title: name, text }, index) => (
              <li key={index} className="flex gap-5 border-t-2 border-white/25 py-6">
                <ContentIcon name={icon} className="mt-0.5 h-7 w-7 shrink-0 text-blush" />
                <div>
                  <h3 className="font-display text-xl sm:text-2xl">{name}</h3>
                  <p className="mt-1.5 max-w-[52ch] leading-relaxed text-white/90">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative h-72 sm:h-[30rem] lg:h-auto">
          <img
            src={image}
            alt={imageDescription}
            loading="lazy"
            className={`absolute inset-0 h-full w-full ${isCutout(image) ? "object-contain object-right-bottom" : "object-cover"}`}
          />
        </div>
      </div>
    </section>
  );
};

export const FaqSection = () => {
  const { visible, title, items } = useContent(HOME, "faq");
  if (!visible) return null;
  return (
    <section id="questions" aria-labelledby="questions-title" className="scroll-mt-20 py-section">
      <div className={`${SHELL} grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16`}>
        <SectionHead id="questions-title" title={title} className="lg:sticky lg:top-32 lg:self-start" />
        <Accordion items={items.map(({ question, answer }) => ({ title: question, text: answer }))} />
      </div>
    </section>
  );
};
