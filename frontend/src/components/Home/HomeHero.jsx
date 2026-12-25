import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HomeSectionLink from "../common/HomeSectionLink";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_LG, BTN_PLUM, FOCUS_RING, SHELL } from "../../constants/customerTheme";

const BACKDROP =
  "bg-[radial-gradient(56%_48%_at_66%_44%,rgba(255,255,255,0.92),transparent_72%),radial-gradient(66%_52%_at_82%_18%,rgba(249,216,233,0.62),transparent_72%),radial-gradient(58%_58%_at_10%_10%,rgba(241,236,248,0.8),transparent_74%),radial-gradient(44%_44%_at_97%_76%,rgba(154,109,232,0.09),transparent_72%),radial-gradient(40%_40%_at_4%_88%,rgba(233,79,155,0.06),transparent_72%)]";

// Labels around the pack (wide screens); a plain list under it on smaller ones
const CALLOUTS = [
  { title: "Soft touch", text: "Designed for everyday comfort", position: "-left-8 top-[18%] xl:-left-12" },
  { title: "Secure protection", text: "Protection that moves with you", position: "-right-4 top-[50%] flex-row-reverse text-right xl:-right-8", flipped: true },
  { title: "Breathable", text: "Fresh comfort throughout your day", position: "-left-4 bottom-[12%] xl:-left-8" },
];

const Ribbons = () => (
  <svg aria-hidden="true" viewBox="0 0 600 480" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
    <defs>
      <linearGradient id="hero-ribbon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#e94f9b" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#9a6de8" stopOpacity="0.08" />
      </linearGradient>
      <linearGradient id="hero-silk" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#9a6de8" stopOpacity="0.11" />
        <stop offset="100%" stopColor="#f9d8e9" stopOpacity="0.03" />
      </linearGradient>
    </defs>
    <path d="M-40 470C110 400 180 250 320 210S530 170 640 30V480Z" fill="url(#hero-silk)" />
    <path d="M20 360C120 260 200 430 330 320S520 110 600 44" fill="none" stroke="url(#hero-ribbon)" strokeWidth="1.5" />
    <path d="M50 316C150 216 250 386 380 276S540 80 610 14" fill="none" stroke="url(#hero-ribbon)" strokeWidth="0.75" opacity="0.4" />
  </svg>
);

const HomeHero = () => (
  <section id="hero" className="relative isolate overflow-hidden bg-cream lg:min-h-[76vh]">
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 ${BACKDROP}`} />
    <div className={SHELL}>
      <div className="grid gap-10 pb-14 pt-11 sm:pt-12 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] lg:items-start lg:pb-20 lg:pt-14 xl:gap-16">
        <div className="relative z-10">
          <p className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-[#c9b6c6]" />
            <span className="text-[0.8125rem] font-bold uppercase leading-none tracking-[0.2em] text-[#6f6172]">Care that moves with you</span>
          </p>
          <h1 className="display-lg mt-8 text-ink">
            <span className="block">“Menstruation is divine”</span>
            <span className="block">Never sacrifice your loved one’s health.</span>
            <span className="text-gradient block pb-1">Never compromise on their safety!</span>
          </h1>
          <p className="mt-8 max-w-[520px] text-[1.0625rem] leading-[1.6] text-[#665a69] sm:text-[1.1875rem]">
            Comfort that lets you move, protection you can trust, and confidence that stays with you - all day.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link to={FRONTEND_ROUTES.SHOP} className={`${BTN_PLUM} ${BTN_LG}`}>
              Explore Care N Safe
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <HomeSectionLink
              section="why"
              className={`group inline-flex items-center gap-2 rounded-btn px-1 py-3 text-sm font-semibold text-ink ${FOCUS_RING}`}
            >
              Why Care N Safe
              <span
                aria-hidden="true"
                className="block h-px w-6 origin-left bg-current transition-transform duration-300 group-hover:scale-x-150"
              />
            </HomeSectionLink>
          </div>
          <p className="mt-6 flex items-center gap-2.5 text-[0.8125rem] text-ink-faint">
            <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-brand-500/70" />
            Designed for everyday comfort &amp; protection
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[640px] pb-10 lg:ml-auto lg:mr-0 lg:max-w-[720px] lg:pb-0">
          <div className="relative aspect-[4/3] w-full lg:aspect-[16/9]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[90%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(249,216,233,0.85),rgba(249,216,233,0)_68%)] blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[8%] top-[8%] h-[60%] w-[60%] rounded-full bg-[radial-gradient(circle,rgba(154,109,232,0.24),rgba(154,109,232,0)_70%)] blur-3xl"
            />
            <Ribbons />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[14%] left-1/2 h-7 w-[44%] -translate-x-1/2 rounded-[50%] bg-plum-900/30 blur-2xl"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <img
                src="/brand/hero-pack.webp"
                alt="Care N Safe XXL 320mm medium-flow sanitary napkin pack of 10"
                width={820}
                height={584}
                fetchPriority="high"
                className="w-[78%] drop-shadow-[0_34px_60px_rgba(36,21,37,0.18)] lg:w-[64%]"
              />
            </div>
            {CALLOUTS.map(({ title, text, position, flipped }) => (
              <div key={title} className={`absolute hidden max-w-[7.5rem] items-center gap-2 lg:flex xl:max-w-[9rem] ${position}`}>
                <div>
                  <p className="text-[0.625rem] font-bold uppercase leading-none tracking-[0.16em] text-[#3d2b40]">{title}</p>
                  <p className="mt-1.5 text-[0.625rem] leading-snug text-ink-faint xl:text-[0.6875rem]">{text}</p>
                </div>
                <span
                  aria-hidden="true"
                  className={`h-px w-5 shrink-0 from-[#d3c3d0] to-transparent xl:w-8 ${flipped ? "bg-gradient-to-l" : "bg-gradient-to-r"}`}
                />
                <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-brand-500/80" />
              </div>
            ))}
          </div>
          <ul className="absolute inset-x-0 bottom-0 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-[#6f6172] lg:hidden">
            {CALLOUTS.map(({ title }) => (
              <li key={title} className="flex items-center gap-2">
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-brand-500" />
                {title}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-b from-transparent to-blush/55" />
  </section>
);

export default HomeHero;
