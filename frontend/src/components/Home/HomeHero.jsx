import { ArrowRight } from "lucide-react";
import ContentLink from "../common/ContentLink";
import RuleEyebrow from "../common/RuleEyebrow";
import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";
import { BTN_LG, BTN_PLUM, FOCUS_RING, SHELL } from "../../constants/customerTheme";

const BACKDROP =
  "bg-[radial-gradient(56%_48%_at_66%_44%,rgba(255,255,255,0.92),transparent_72%),radial-gradient(66%_52%_at_82%_18%,rgba(251,217,234,0.75),transparent_72%),radial-gradient(58%_58%_at_10%_10%,rgba(231,222,247,0.8),transparent_74%),radial-gradient(44%_44%_at_97%_76%,rgba(154,109,232,0.14),transparent_72%),radial-gradient(40%_40%_at_4%_88%,rgba(233,79,155,0.08),transparent_72%)]";

// Places of the labels around the pack (wide screens); a plain list under it on smaller ones
const SPOTS = ["-left-6 top-[8%] xl:-left-10", "-right-2 top-[46%] flex-row-reverse text-right xl:-right-6", "-left-2 bottom-[4%] xl:-left-6"];

const Ribbons = () => (
  <svg aria-hidden="true" viewBox="0 0 600 480" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
    <defs>
      <linearGradient id="hero-ribbon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e94f9b" stopOpacity="0.28" />
        <stop offset="100%" stopColor="#9a6de8" stopOpacity="0.12" />
      </linearGradient>
      <linearGradient id="hero-silk" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#9a6de8" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#fbd9ea" stopOpacity="0.04" />
      </linearGradient>
    </defs>
    <path d="M-40 470C110 400 180 250 320 210S530 170 640 30V480Z" fill="url(#hero-silk)" />
    <path d="M20 360C120 260 200 430 330 320S520 110 600 44" fill="none" stroke="url(#hero-ribbon)" strokeWidth="1.5" />
    <path d="M50 316C150 216 250 386 380 276S540 80 610 14" fill="none" stroke="url(#hero-ribbon)" strokeWidth="0.75" opacity="0.4" />
  </svg>
);

const HomeHero = () => {
  const { eyebrow, title, accent, text, button, secondButton, note, image, imageDescription, cards } = useContent(HOME, "hero");
  return (
    <section id="hero" className="relative isolate overflow-hidden bg-cream lg:min-h-[76vh]">
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 ${BACKDROP}`} />
      <div className={SHELL}>
        <div className="grid gap-10 pb-14 pt-11 sm:pt-12 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] lg:items-center lg:pb-20 lg:pt-16 xl:gap-16">
          <div className="relative z-10">
            <RuleEyebrow>{eyebrow}</RuleEyebrow>
            <h1 className="mt-7 font-display text-[clamp(2.375rem,9vw,3rem)] leading-[1.04] text-ink lg:text-[clamp(3rem,4.1vw,4.25rem)]">
              {title}
              {accent && <span className="text-gradient block pb-1">{accent}</span>}
            </h1>
            <p className="mt-7 max-w-[520px] text-[1.0625rem] leading-[1.6] text-ink-soft sm:text-[1.1875rem]">{text}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <ContentLink to={button.link} className={`${BTN_PLUM} ${BTN_LG}`}>
                {button.label}
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </ContentLink>
              {secondButton.label && (
                <ContentLink to={secondButton.link} className={`group inline-flex items-center gap-2 rounded-btn px-1 py-3 text-sm font-semibold text-ink ${FOCUS_RING}`}>
                  {secondButton.label}
                  <span aria-hidden="true" className="block h-px w-6 origin-left bg-current transition-transform duration-300 group-hover:scale-x-150" />
                </ContentLink>
              )}
            </div>
            {note && (
              <p className="mt-6 flex items-center gap-2.5 text-[0.8125rem] text-ink-faint">
                <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-brand-500/70" />
                {note}
              </p>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-[640px] lg:ml-auto lg:mr-0 lg:max-w-[760px]">
            <div className="relative aspect-[4/3] w-full lg:aspect-[16/10]">
              <div aria-hidden="true" className="pointer-events-none absolute inset-[5%] rounded-full bg-[radial-gradient(circle,rgba(251,217,234,0.95),rgba(251,217,234,0)_68%)] blur-2xl" />
              <div aria-hidden="true" className="pointer-events-none absolute left-[8%] top-[8%] h-[60%] w-[60%] rounded-full bg-[radial-gradient(circle,rgba(154,109,232,0.3),rgba(154,109,232,0)_70%)] blur-3xl" />
              <Ribbons />
              <div aria-hidden="true" className="pointer-events-none absolute bottom-[12%] left-1/2 h-7 w-[48%] -translate-x-1/2 rounded-[50%] bg-plum-900/35 blur-2xl" />
              <div className="absolute inset-0 flex items-center justify-center">
                <img
                  src={image}
                  alt={imageDescription}
                  fetchPriority="high"
                  className="animate-rise max-h-[88%] w-[82%] -rotate-3 object-contain drop-shadow-[0_34px_60px_rgba(42,22,87,0.28)] lg:w-[68%]"
                />
              </div>
              {cards.slice(0, SPOTS.length).map((card, index) => (
                <div key={index} className={`absolute hidden max-w-[9rem] items-center gap-2 lg:flex xl:max-w-[10.5rem] ${SPOTS[index]}`}>
                  <div>
                    <p className="text-[0.6875rem] font-bold uppercase leading-tight tracking-[0.14em] text-ink">{card.title}</p>
                    <p className="mt-1.5 text-xs leading-snug text-ink-soft">{card.text}</p>
                  </div>
                  <span aria-hidden="true" className={`h-px w-5 shrink-0 from-iris-300 to-transparent xl:w-8 ${index === 1 ? "bg-gradient-to-l" : "bg-gradient-to-r"}`} />
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500/80" />
                </div>
              ))}
            </div>
            <ul className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-ink-soft lg:hidden">
              {cards.map((card, index) => (
                <li key={index} className="flex items-center gap-2">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-brand-500" />
                  {card.title}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-b from-transparent to-blush/55" />
    </section>
  );
};

export default HomeHero;
