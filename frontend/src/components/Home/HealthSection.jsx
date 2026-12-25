import { ArrowRight } from "lucide-react";
import CycleCalculator from "../Health/CycleCalculator";
import ContentIcon from "../common/ContentIcon";
import ContentLink from "../common/ContentLink";
import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_MD, BTN_OUTLINE, CONTAINER } from "../../constants/customerTheme";

const HealthSection = () => {
  const { visible, eyebrow, title, text, button, items } = useContent(HOME, "health");
  if (!visible) return null;
  return (
    <section id="health" aria-labelledby="health-title" className="relative overflow-hidden bg-white py-section">
      <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-20 h-96 w-96 rounded-full bg-brand-200/45 blur-3xl" />
      <div className={`${CONTAINER} relative`}>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-end lg:gap-20">
          <div>
            <SectionHead id="health-title" number="09" eyebrow={eyebrow} title={title} lead={text} />
            <ContentLink to={button.link} className={`${BTN_OUTLINE} ${BTN_MD} mt-8`}>
              {button.label}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </ContentLink>
          </div>
          <ul className="grid gap-6 sm:grid-cols-3 lg:grid-cols-1">
            {items.map((item, index) => (
              <li key={index} className="flex gap-4">
                <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <ContentIcon name={item.icon} className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-sans font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-16">
          <CycleCalculator />
        </div>
      </div>
    </section>
  );
};

export default HealthSection;
