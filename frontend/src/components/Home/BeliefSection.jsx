import FadeIn from "../common/FadeIn";
import Portrait from "../common/Portrait";
import RuleEyebrow from "../common/RuleEyebrow";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { CONTAINER } from "../../constants/customerTheme";

const BeliefSection = () => {
  const { visible, eyebrow, title, accent, text, image, imageDescription, items } = useContent(HOME, "belief");
  if (!visible) return null;
  return (
    <section
      id="belief"
      aria-labelledby="belief-title"
      className="relative overflow-hidden bg-cream bg-[linear-gradient(rgba(251,217,234,0.55)_0%,rgba(252,249,255,0)_20%),radial-gradient(40%_34%_at_4%_78%,rgba(231,222,247,0.7),transparent_72%)] py-16 lg:py-[4.5rem]"
    >
      <div className={CONTAINER}>
        <div className="grid gap-y-7 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10 lg:gap-y-6">
          <FadeIn className="lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:pt-10">
            <RuleEyebrow>{eyebrow}</RuleEyebrow>
            <h2 id="belief-title" className="mt-6 font-display text-[clamp(2.5rem,9vw,3.25rem)] leading-[1.02] lg:mt-7 lg:text-[clamp(2.75rem,4.4vw,3.75rem)]">
              <span className="block max-w-[17ch] text-ink">{title}</span>
              {accent && <span className="text-gradient mt-2 block pb-1">{accent}</span>}
            </h2>
          </FadeIn>
          <figure className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:ml-auto lg:w-full lg:max-w-[23rem] lg:self-center">
            <Portrait src={image} alt={imageDescription} />
          </figure>
          <p className="max-w-[54ch] text-[1.0625rem] leading-[1.62] text-ink-soft sm:text-lg lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:mt-1">{text}</p>
        </div>
        <ul className="mt-10 grid gap-x-10 gap-y-6 border-t border-line pt-7 text-center sm:grid-cols-3 lg:mt-12">
          {items.map((item, index) => (
            <li key={index}>
              <p className="text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-ink">{item.title}</p>
              <p className="mx-auto mt-1.5 max-w-[26ch] text-[0.9375rem] leading-snug text-ink-soft">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default BeliefSection;
