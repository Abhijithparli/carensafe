import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import FadeIn from "../common/FadeIn";
import RuleEyebrow from "../common/RuleEyebrow";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_GRADIENT, BTN_LG, CONTAINER } from "../../constants/customerTheme";

const PLEDGES = [
  { label: "Break the silence", title: "Make menstruation easier to talk about.", text: "Encourage open, respectful conversations about menstrual health." },
  { label: "Educate", title: "Knowledge builds confidence.", text: "Promote accurate menstrual-health awareness for girls, boys, families and communities." },
  { label: "Provide", title: "Dignity requires access.", text: "Support access to menstrual products, clean water, privacy, hygienic facilities and safe disposal." },
];

const ResponsibilitySection = () => (
  <section
    id="responsibility"
    aria-labelledby="responsibility-title"
    className="relative scroll-mt-16 overflow-hidden bg-plum-800 bg-[linear-gradient(rgba(249,216,233,0.14)_0%,rgba(249,216,233,0)_26%),radial-gradient(48%_40%_at_6%_86%,rgba(154,109,232,0.16),transparent_70%),radial-gradient(38%_32%_at_92%_8%,rgba(233,79,155,0.12),transparent_72%)] py-section text-cream"
  >
    <div className={CONTAINER}>
      <div className="grid gap-y-12 lg:grid-cols-12 lg:gap-x-14 lg:gap-y-16">
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
          <RuleEyebrow tone="dark">Beyond the product</RuleEyebrow>
          <h2
            id="responsibility-title"
            className="mt-6 font-display text-[clamp(2.25rem,8vw,3rem)] leading-[1.04] lg:mt-7 lg:text-[clamp(2.5rem,3.6vw,3.5rem)]"
          >
            Her health is <span className="text-gradient">everyone’s</span> responsibility.
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-cream/75">
            Menstrual health should never be surrounded by silence, shame or lack of access. Creating change begins with awareness,
            education and dignity.
          </p>
        </div>
        <figure className="relative overflow-hidden rounded-[28px] bg-plum-700 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
          <img
            src="/brand/responsibility-student.webp"
            alt="A smiling student with books walking through a school corridor, classmates behind them"
            loading="lazy"
            className="h-full min-h-[22rem] w-full object-cover sm:min-h-[26rem] lg:absolute lg:inset-0"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum-900/45 via-transparent to-transparent" />
        </figure>
        <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2">
          <ul className="space-y-9">
            {PLEDGES.map(({ label, title, text }) => (
              <li key={label}>
                <FadeIn>
                  <span aria-hidden="true" className="block h-px bg-gradient-to-r from-brand-500/80 via-iris-500/45 to-transparent" />
                  <p className="pt-5 text-xs font-bold uppercase tracking-[0.18em] text-blush/75">{label}</p>
                  <h3 className="mt-3 font-display text-[1.75rem] leading-[1.15]">{title}</h3>
                  <p className="mt-2 max-w-md leading-relaxed text-cream/70">{text}</p>
                </FadeIn>
              </li>
            ))}
          </ul>
          <p className="mt-9 max-w-md text-sm leading-relaxed text-cream/60">
            We state these as responsibilities we hold - not as achievements we claim.
          </p>
        </div>
      </div>

      <div className="mt-20 text-center lg:mt-28">
        <span aria-hidden="true" className="mx-auto block h-px w-24 bg-gradient-to-r from-transparent via-brand-500 to-transparent" />
        <p className="mx-auto mt-10 max-w-4xl font-display text-[clamp(2rem,6.4vw,3.75rem)] leading-[1.06]">
          Menstrual health is not only a woman’s issue.
        </p>
        <p className="mx-auto mt-7 font-display text-[clamp(1.375rem,3.4vw,2.125rem)] leading-[1.3] text-blush/85">
          It is a family responsibility.
          <br />
          It is a social responsibility.
        </p>
      </div>

      <div className="mt-16 grid gap-10 border-t border-cream/12 pt-12 lg:mt-20 lg:grid-cols-12 lg:items-center lg:gap-14">
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-gradient font-display text-2xl">May 28</span>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-cream/70">World Menstrual Hygiene Day</h3>
          </div>
          <p className="mt-4 font-display text-2xl leading-[1.2]">
            Don’t just mark the day.
            <br />
            Live its message.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-cream/60">
            {["Break the silence.", "Educate.", "Provide dignity.", "Encourage healthy menstrual practices."].map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5 lg:justify-self-end">
          <Link to={FRONTEND_ROUTES.MENSTRUAL_HEALTH} className={`${BTN_GRADIENT} ${BTN_LG}`}>
            Learn About Menstrual Health
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default ResponsibilitySection;
