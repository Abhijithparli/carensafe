import FadeIn from "../common/FadeIn";
import RuleEyebrow from "../common/RuleEyebrow";
import { CONTAINER } from "../../constants/customerTheme";

const VALUES = [
  { title: "Care", text: "Because her comfort matters." },
  { title: "Dignity", text: "Because menstruation should never be a source of shame." },
  { title: "Confidence", text: "Because her period shouldn't stop her life." },
];

const BeliefSection = () => (
  <section
    id="belief"
    aria-labelledby="belief-title"
    className="relative overflow-hidden bg-cream bg-[linear-gradient(rgba(249,216,233,0.55)_0%,rgba(255,249,247,0)_20%),radial-gradient(40%_34%_at_4%_78%,rgba(241,236,248,0.7),transparent_72%)] py-16 lg:py-[4.5rem]"
  >
    <div className={CONTAINER}>
      <div className="grid gap-y-7 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10 lg:gap-y-6">
        <FadeIn className="lg:col-span-7 lg:col-start-1 lg:row-start-1">
          <RuleEyebrow>More than protection</RuleEyebrow>
          <h2
            id="belief-title"
            className="mt-6 font-display text-[clamp(2.5rem,9vw,3.25rem)] leading-[1.02] lg:mt-7 lg:text-[clamp(2.75rem,4.4vw,3.75rem)]"
          >
            <span className="block max-w-[17ch] text-ink">She deserves more than a sanitary napkin.</span>
            <span className="text-gradient mt-2 block pb-1">She deserves care.</span>
          </h2>
        </FadeIn>
        <figure className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:ml-auto lg:max-w-[21rem] lg:self-center">
          <div className="relative overflow-hidden rounded-[20px] shadow-[0_30px_60px_-30px_rgba(36,21,37,0.35)]">
            <img
              src="/brand/belief-woman.webp"
              alt="A woman going about an ordinary day in warm afternoon light"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(72%_62%_at_50%_42%,transparent,rgba(249,216,233,0.2)_80%,rgba(241,236,248,0.3)_100%)]"
            />
          </div>
        </figure>
        <p className="max-w-[54ch] text-[1.0625rem] leading-[1.62] text-[#665a69] sm:text-lg lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:mt-1">
          There are countless sanitary products available today. So why Care N Safe? Because when it comes to the woman you love,
          ordinary should never be the only choice.
        </p>
      </div>
      <ul className="mt-10 grid gap-x-10 gap-y-6 border-t border-[#ecdfe9] pt-6 text-center sm:grid-cols-3 lg:mt-12">
        {VALUES.map(({ title, text }) => (
          <li key={title}>
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-ink">{title}</p>
            <p className="mx-auto mt-1.5 max-w-[26ch] text-[0.9375rem] leading-snug text-[#7d7080]">{text}</p>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default BeliefSection;
