import { ArrowRight } from "lucide-react";
import ContentLink from "../common/ContentLink";
import RuleEyebrow from "../common/RuleEyebrow";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { isCutout } from "../../utils/picture";
import { stripMarkers } from "../../utils/siteEditor";
import { BTN_LG, BTN_OUTLINE, SHELL } from "../../constants/customerTheme";

const TITLE = "w-max max-w-[min(100%,9.4em)] font-display text-[clamp(1.75rem,9.6vw,3.25rem)] leading-[1.06] lg:max-w-[9.4em] lg:text-[clamp(2.75rem,4.5vw,4.75rem)]";
const CUT = "bg-cream shadow-[0_0_0_18px_var(--color-cream)] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]";

// The title cuts into the picture panel: the same words in the page colour with a wide edge, and a filter that rounds every
// corner. It follows the lines by itself, whatever the text or screen size.
const TitleCut = ({ title, accent }) => (
  <>
    <svg aria-hidden="true" className="absolute h-0 w-0">
      <filter id="hero-cut" x="-20%" y="-20%" width="300%" height="140%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="11" />
        <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11.5" result="shape" />
        <feFlood className="[flood-color:var(--color-cream)]" />
        <feComposite operator="in" in2="shape" />
      </filter>
    </svg>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden select-none text-transparent [filter:url(#hero-cut)] lg:block">
      <span className="absolute -inset-y-20 left-0 right-0 bg-cream" />
      <div className={`relative ${TITLE}`}>
        <span className={CUT}>{stripMarkers(title)}</span>
        {accent && (
          <span className="block pb-1">
            <span className={CUT}>{stripMarkers(accent)}</span>
          </span>
        )}
      </div>
    </div>
  </>
);

// People span the panel and stand on its bottom edge (a tall picture is cut there), packs float in the middle, any other picture fills it
const pictureFit = (src) => {
  if (!isCutout(src)) return "absolute inset-0 h-full w-full object-cover";
  return src.includes("/people/")
    ? "relative mt-auto h-auto w-full shrink-0"
    : "absolute inset-0 h-full w-full object-contain p-10 drop-shadow-[0_34px_60px_rgba(42,22,87,0.28)] lg:pl-[22%]";
};

const HomeHero = () => {
  const { eyebrow, title, accent, text, button, image, imageDescription } = useContent(HOME, "hero");
  return (
    <section id="hero" className="relative isolate overflow-hidden bg-cream">
      <div className={`${SHELL} pb-14 pt-9 sm:pt-12 lg:pb-16 lg:pt-8`}>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[36%_minmax(0,1fr)] lg:gap-x-0 xl:grid-cols-[34%_minmax(0,1fr)]">
          <div className="relative z-10 lg:self-center lg:py-10">
            <RuleEyebrow>{eyebrow}</RuleEyebrow>
            <div className="relative mt-7">
              <TitleCut title={title} accent={accent} />
              <h1 className={`${TITLE} text-ink`}>
                {title}
                {accent && <span className="text-gradient block pb-1">{accent}</span>}
              </h1>
            </div>
            <p className="mt-7 max-w-[30rem] text-[1.0625rem] leading-[1.6] text-ink-soft lg:pr-10">{text}</p>
            <div className="mt-8">
              <ContentLink to={button.link} className={`${BTN_OUTLINE} ${BTN_LG}`}>
                {button.label}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </ContentLink>
            </div>
          </div>

          <div className="relative flex aspect-square min-w-0 flex-col overflow-hidden rounded-[32px] bg-gradient-to-b from-iris-100 via-blush to-iris-200 sm:aspect-[4/3] lg:aspect-auto lg:h-[clamp(34rem,46vw,46rem)] lg:rounded-[40px]">
            <span aria-hidden="true" className="absolute left-1/2 top-[12%] aspect-square w-[78%] -translate-x-1/3 rounded-full bg-white/45 blur-2xl" />
            <span aria-hidden="true" className="absolute left-1/2 top-[14%] aspect-square w-[74%] -translate-x-[38%] rounded-full border border-white/70" />
            <img src={image} alt={imageDescription} fetchPriority="high" className={`animate-rise ${pictureFit(image)}`} />
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-16 bg-gradient-to-b from-transparent to-blush/55" />
    </section>
  );
};

export default HomeHero;
