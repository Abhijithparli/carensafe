import RuleEyebrow from "./RuleEyebrow";
import Portrait from "./Portrait";
import { SHELL } from "../../constants/customerTheme";

// Opening of Our Story and Menstrual Health: small caps line, big title, lead and a portrait photo beside them
const StoryHero = ({ eyebrow, title, accent, text, image, imageDescription, children }) => (
  <section className="relative isolate overflow-hidden bg-cream">
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(58%_70%_at_88%_12%,rgba(251,217,234,0.7),transparent_68%),radial-gradient(46%_56%_at_6%_96%,rgba(231,222,247,0.75),transparent_70%)]"
    />
    <div className={`${SHELL} grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-12 lg:gap-14 lg:py-24`}>
      <div className="lg:col-span-7">
        <RuleEyebrow>{eyebrow}</RuleEyebrow>
        <h1 className="mt-6 max-w-[16ch] font-display text-[clamp(2.5rem,8vw,3.5rem)] leading-[1.02] text-ink lg:mt-7 lg:text-[clamp(3rem,4.6vw,4.4rem)]">
          {title}
          {accent && <span className="text-gradient block pb-1">{accent}</span>}
        </h1>
        <p className="mt-6 max-w-[50ch] text-[1.0625rem] leading-[1.62] text-ink-soft sm:text-lg">{text}</p>
        {children}
      </div>
      <figure className="lg:col-span-5 lg:ml-auto lg:w-full lg:max-w-[22rem] xl:max-w-[26rem] 2xl:max-w-[30rem]">
        <Portrait src={image} alt={imageDescription} eager />
      </figure>
    </div>
  </section>
);

export default StoryHero;
