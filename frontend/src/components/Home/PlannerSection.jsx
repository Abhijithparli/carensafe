import { ArrowRight } from "lucide-react";
import CycleCalculator from "../Health/CycleCalculator";
import ContentLink from "../common/ContentLink";
import SectionHead from "../common/SectionHead";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_MD, BTN_OUTLINE, SHELL } from "../../constants/customerTheme";

const PlannerSection = () => {
  const { visible, title, text, button } = useContent(HOME, "health");
  if (!visible) return null;
  return (
    <section aria-labelledby="planner-title" className="py-section">
      <div className={SHELL}>
        <div className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHead id="planner-title" title={title} lead={text} className="max-w-2xl" />
          <ContentLink to={button.link} className={`${BTN_OUTLINE} ${BTN_MD}`}>
            {button.label}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </ContentLink>
        </div>
        <div className="mt-10">
          <CycleCalculator />
        </div>
      </div>
    </section>
  );
};

export default PlannerSection;
