import RuleEyebrow from "./RuleEyebrow";
import { SHELL } from "../../constants/customerTheme";

// Opening of Our Story and Menstrual Health: small caps line, big title, lead and a portrait photo beside them
const StoryHero = ({ eyebrow, title, lead, image, imageAlt, titleClass = "max-w-[15ch] text-[clamp(2.5rem,8vw,3.5rem)] leading-[1.02] lg:text-[clamp(3rem,4.8vw,4.5rem)]", children }) => (
  <section className="relative isolate overflow-hidden bg-cream">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(58%_70%_at_88%_12%,rgba(249,216,233,0.62),transparent_68%),radial-gradient(46%_56%_at_6%_96%,rgba(241,236,248,0.75),transparent_70%)]"
    />
    <div className={`${SHELL} grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-12 lg:gap-14 lg:py-24`}>
      <div className="lg:col-span-7">
        <RuleEyebrow>{eyebrow}</RuleEyebrow>
        <h1 className={`mt-6 font-display text-ink lg:mt-7 ${titleClass}`}>{title}</h1>
        <p className="mt-6 max-w-[50ch] text-[1.0625rem] leading-[1.62] text-ink-soft sm:text-lg">{lead}</p>
        {children}
      </div>
      <figure className="lg:col-span-5 lg:ml-auto lg:w-full lg:max-w-[22rem] xl:max-w-[26rem] 2xl:max-w-[30rem]">
        <img
          src={image}
          alt={imageAlt}
          width={800}
          height={1000}
          fetchPriority="high"
          className="aspect-[4/5] w-full rounded-[22px] object-cover shadow-[0_34px_68px_-34px_rgba(36,21,37,0.38)]"
        />
      </figure>
    </div>
  </section>
);

export default StoryHero;
