import { ArrowRight } from "lucide-react";
import ContentLink from "../common/ContentLink";
import FadeIn from "../common/FadeIn";
import RuleEyebrow from "../common/RuleEyebrow";
import { useContent } from "../../hooks/common/useContent";
import { isCutout } from "../../utils/picture";
import { HOME } from "../../content/home";
import { BTN_GRADIENT, BTN_LG, CONTAINER } from "../../constants/customerTheme";

const ResponsibilitySection = () => {
  const content = useContent(HOME, "responsibility");
  const { visible, eyebrow, title, accent, titleEnd, text, image, imageDescription, items, note, statement, statementText, dateLabel, dateTitle, dateText, button } = content;
  if (!visible) return null;
  return (
    <section
      id="responsibility"
      aria-labelledby="responsibility-title"
      className="relative scroll-mt-16 overflow-hidden bg-plum-800 bg-[linear-gradient(rgba(251,217,234,0.14)_0%,rgba(251,217,234,0)_26%),radial-gradient(48%_40%_at_6%_86%,rgba(154,109,232,0.22),transparent_70%),radial-gradient(38%_32%_at_92%_8%,rgba(233,79,155,0.16),transparent_72%)] py-section text-cream"
    >
      <div className={CONTAINER}>
        <div className="grid gap-y-12 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-16">
          <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
            <RuleEyebrow tone="dark">{eyebrow}</RuleEyebrow>
            <h2 id="responsibility-title" className="mt-6 font-display text-[clamp(2.25rem,8vw,3rem)] leading-[1.04] lg:mt-7 lg:text-[clamp(2.5rem,3.6vw,3.5rem)]">
              {title} <span className="text-gradient-light">{accent}</span> {titleEnd}
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-cream/75">{text}</p>
          </div>
          <figure className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(150deg,#f58cc0_0%,#a678ea_55%,#5a35a8_100%)] lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
            <img
              src={image}
              alt={imageDescription}
              loading="lazy"
              className={`h-full min-h-[22rem] w-full sm:min-h-[26rem] lg:absolute lg:inset-0 ${isCutout(image) ? "object-contain object-bottom pt-8" : "object-cover"}`}
            />
          </figure>
          <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2">
            <ul className="space-y-9">
              {items.map((item, index) => (
                <li key={index}>
                  <FadeIn>
                    <span aria-hidden="true" className="block h-px bg-gradient-to-r from-brand-500/80 via-iris-500/45 to-transparent" />
                    <p className="pt-5 text-xs font-bold uppercase tracking-[0.18em] text-blush/75">{item.label}</p>
                    <h3 className="mt-3 font-display text-[1.75rem] leading-[1.15]">{item.title}</h3>
                    <p className="mt-2 max-w-md leading-relaxed text-cream/70">{item.text}</p>
                  </FadeIn>
                </li>
              ))}
            </ul>
            <p className="mt-9 max-w-md text-sm leading-relaxed text-cream/60">{note}</p>
          </div>
        </div>

        <div className="mt-20 text-center lg:mt-28">
          <span aria-hidden="true" className="mx-auto block h-px w-24 bg-gradient-to-r from-transparent via-brand-500 to-transparent" />
          <p className="mx-auto mt-10 max-w-4xl font-display text-[clamp(2rem,6.4vw,3.75rem)] leading-[1.06]">{statement}</p>
          <p className="mx-auto mt-7 font-display text-[clamp(1.375rem,3.4vw,2.125rem)] leading-[1.3] text-blush/85">{statementText}</p>
        </div>

        <div className="mt-16 grid gap-10 border-t border-cream/12 pt-12 lg:mt-20 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <span className="text-gradient-light font-display text-2xl">{dateLabel}</span>
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-cream/70">{dateTitle}</h3>
            </div>
            <p className="mt-4 max-w-[34ch] font-display text-2xl leading-[1.2]">{dateText}</p>
          </div>
          <div className="lg:col-span-5 lg:justify-self-end">
            <ContentLink to={button.link} className={`${BTN_GRADIENT} ${BTN_LG}`}>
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
