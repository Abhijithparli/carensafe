import FadeIn from "../common/FadeIn";
import RuleEyebrow from "../common/RuleEyebrow";
import { useContent } from "../../hooks/common/useContent";
import { isCutout } from "../../utils/picture";
import { HOME } from "../../content/home";
import { CONTAINER } from "../../constants/customerTheme";

const CARD_TINTS = ["bg-gradient-to-br from-blush to-brand-50", "bg-gradient-to-br from-iris-100 to-iris-50", "bg-gradient-to-br from-tint-280/70 to-tint-280/20"];

// A cut-out person stands in the panel with their head above its top edge; any other picture simply fills a frame
const Picture = ({ src, alt }) =>
  isCutout(src) ? (
    <div className="relative">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-[17%] overflow-hidden rounded-[32px] bg-gradient-to-br from-iris-200 via-blush to-brand-200 lg:rounded-[40px]">
        <span className="absolute -right-[12%] top-[8%] aspect-square w-[70%] rounded-full border border-white/70" />
        <span className="absolute -right-[4%] top-[20%] aspect-square w-[54%] rounded-full bg-white/40 blur-2xl" />
      </div>
      <img src={src} alt={alt} loading="lazy" className="relative max-h-[34rem] w-full rounded-b-[32px] object-contain object-bottom lg:rounded-b-[40px]" />
    </div>
  ) : (
    <img src={src} alt={alt} loading="lazy" className="aspect-[4/3] w-full rounded-[32px] object-cover lg:rounded-[40px]" />
  );

// People stand on the bottom edge (a tall picture is cut there), products float.
// Text with a picture beside it, or below it where the card is narrow (three in a row on tablets)
const ReasonCard = ({ title, text, image, tint }) => {
  const isPerson = /\/people\/|\/model-/.test(image);
  return (
    <div className={`@container h-full overflow-hidden rounded-[28px] lg:rounded-[32px] ${tint}`}>
      <div className="group relative flex h-full flex-col @min-[20.5rem]:min-h-[13.5rem] @min-[20.5rem]:flex-row">
        <div className={`relative z-10 p-6 lg:p-7 ${image ? "@min-[20.5rem]:w-[50%] @min-[20.5rem]:self-center @min-[20.5rem]:pr-0" : ""}`}>
          <h3 className="font-display text-[1.75rem] leading-tight text-ink lg:text-[2.125rem]">{title}</h3>
          <p className="mt-2 text-balance text-[0.9375rem] leading-relaxed lg:text-base text-ink-soft">{text}</p>
        </div>
        {image && (
          <div className="relative mt-auto flex h-44 flex-col pt-3 @min-[20.5rem]:absolute @min-[20.5rem]:inset-y-0 @min-[20.5rem]:right-0 @min-[20.5rem]:h-auto @min-[20.5rem]:w-[47%]">
            <span aria-hidden="true" className="absolute left-1/2 top-1/2 aspect-square h-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/45" />
            <img
              src={image}
              alt=""
              loading="lazy"
              className={`transition-transform duration-700 ease-glide ${
                isPerson
                  ? "relative mx-auto mt-auto w-36 shrink-0 origin-top group-hover:scale-105 @min-[20.5rem]:w-[84%]"
                  : "absolute inset-0 h-full w-full rotate-[10deg] object-contain p-4 @min-[20.5rem]:pl-5 drop-shadow-[0_18px_22px_rgba(42,22,87,0.28)] group-hover:rotate-[4deg] group-hover:scale-105"
              }`}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const BeliefSection = () => {
  const { visible, eyebrow, title, accent, text, image, imageDescription, items } = useContent(HOME, "belief");
  if (!visible) return null;
  return (
    <section
      id="belief"
      aria-labelledby="belief-title"
      className="relative overflow-hidden bg-cream bg-[linear-gradient(rgba(251,217,234,0.55)_0%,rgba(252,249,255,0)_24%)] py-16 lg:py-20"
    >
      <div className={CONTAINER}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-14">
          <FadeIn className="lg:order-2">
            <RuleEyebrow>{eyebrow}</RuleEyebrow>
            <h2 id="belief-title" className="mt-6 text-balance font-display text-[clamp(2.375rem,9vw,3.25rem)] leading-[1.04] lg:text-[clamp(2.5rem,3.6vw,3.25rem)]">
              <span className="block text-ink">{title}</span>
              {accent && <span className="text-gradient mt-1 block pb-1">{accent}</span>}
            </h2>
            <p className="mt-6 max-w-[54ch] text-[1.0625rem] leading-[1.65] text-ink-soft sm:text-lg">{text}</p>
          </FadeIn>
          <FadeIn>
            <Picture src={image} alt={imageDescription} />
          </FadeIn>
        </div>
        {items.length > 0 && (
          <ul className="mt-6 grid gap-4 sm:grid-cols-3 lg:mt-8 lg:gap-6">
            {items.map((item, index) => (
              <li key={index}>
                <FadeIn delay={(index % 3) * 0.08} className="h-full">
                  <ReasonCard {...item} tint={CARD_TINTS[index % CARD_TINTS.length]} />
                </FadeIn>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

export default BeliefSection;
