import { Link } from "react-router-dom";
import { ArrowRight, Heart } from "lucide-react";
import FadeIn from "../common/FadeIn";
import HomeSectionLink from "../common/HomeSectionLink";
import SectionHead from "../common/SectionHead";
import PadHotspots from "./PadHotspots";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { FEATURES_11 } from "../../constants/technology";
import { BTN_LG, BTN_PLUM, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

const TEXT = "text-[1.0625rem] leading-[1.7] text-ink-soft sm:text-lg";
const QUOTE = "font-display text-[clamp(1.375rem,3.6vw,1.75rem)] leading-[1.25] text-ink";
const TITLE = "font-display text-[clamp(1.75rem,4.6vw,2.5rem)] leading-[1.1] text-ink";
const DIVIDER = "mt-14 border-t border-[#ecdfe9] pt-10 lg:mt-16 lg:pt-12";

const COMBINES = [
  { lead: "Up to 250 ml absorption capacity", rest: ", subject to validated product testing." },
  { lead: "100% hot-air cotton", rest: ", as specified for the product’s cotton component." },
  { lead: "Breathable backsheet", rest: " designed to support comfort." },
  { lead: "Japan-origin Sumitomo sodium-based absorbent gel", rest: ", subject to supplier documentation." },
  { lead: "11-in-1 advanced technology", rest: ", incorporating multiple product features." },
];

const WhySection = () => (
  <section id="why" aria-labelledby="why-title" className="relative scroll-mt-16 overflow-hidden bg-cream py-16 sm:py-20 lg:py-24">
    <div className={CONTAINER}>
      <SectionHead
        id="why-title"
        number="04"
        eyebrow="Why Care N Safe"
        title="Menstruation is divine. Her health is precious."
        className="max-w-2xl"
      />

      <div className="mt-10 max-w-[60ch] space-y-6 lg:mt-12">
        <FadeIn>
          <p className={`${QUOTE} border-l-2 border-brand-500 pl-5`}>
            We love our daughters. We adore our wives. We cherish our mothers. But are we truly protecting them during menstruation?
          </p>
        </FadeIn>
        <FadeIn className="space-y-6">
          <p className={TEXT}>
            Nature has given a woman the extraordinary possibility of creating new life. Menstruation is a natural part of this
            beautiful journey - a process that deserves understanding, dignity and care.
          </p>
          <p className={TEXT}>
            She spends her life caring for others. She puts her family’s happiness before her own. She silently endures discomfort,
            fulfils her responsibilities and keeps moving forward, even on difficult days.
          </p>
          <p className={QUOTE}>But when it comes to her menstrual health, are we giving her the care she truly deserves?</p>
        </FadeIn>
        <FadeIn className="space-y-6">
          <p className={TEXT}>
            Think of a schoolgirl who cannot find a clean toilet to change her sanitary napkin. Think of a woman at work who has no
            suitable facility for hours. Think of the discomfort and embarrassment they may endure simply because basic hygiene
            facilities are unavailable.
          </p>
          <p className={QUOTE}>
            Should our daughters have to suffer in silence? Should the women who mean the world to us ever have to compromise their
            dignity?
          </p>
        </FadeIn>
        <FadeIn className="space-y-6">
          <p className={TEXT}>
            A sanitary napkin may seem like a small purchase. But the choice we make reflects how much we care about the women we
            love.
          </p>
          <div className="space-y-3">
            <p className={TITLE}>
              <span className="text-gradient">Never let price alone decide what she deserves.</span>
            </p>
            <p className={QUOTE}>Never overlook safety, quality and comfort. Because her well-being is priceless.</p>
          </div>
        </FadeIn>
      </div>

      <div className={DIVIDER}>
        <div className="max-w-[60ch]">
          <h3 className={TITLE}>Why Care N Safe?</h3>
          <p className={`${TEXT} mt-5`}>
            Care N Safe was created with a simple belief: women deserve thoughtful care during every stage of their menstrual
            journey.
          </p>
        </div>
        <div className="mt-12 grid items-center gap-12 lg:mt-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:gap-14">
          <PadHotspots />
          <div>
            <p className="text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-ink lg:pl-[5.25rem]">Our product combines</p>
            <ul className="mt-6 space-y-5 lg:space-y-6">
              {COMBINES.map(({ lead, rest }) => (
                <li key={lead} className="flex items-start lg:gap-5">
                  <svg aria-hidden="true" viewBox="0 0 64 12" className="mt-[0.4375rem] hidden h-3 w-16 shrink-0 text-[#d9c6d6] lg:block">
                    <path d="M64 6H12" fill="none" stroke="currentColor" strokeLinecap="round" />
                    <circle cx="6" cy="6" r="2.5" fill="#e94f9b" />
                  </svg>
                  <p className="max-w-[42ch] text-[0.9375rem] leading-relaxed text-ink-soft sm:text-base">
                    <strong className="font-semibold text-ink">{lead}</strong>
                    {rest}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-[46ch] text-sm leading-relaxed text-ink-soft lg:ml-[5.25rem]">
              Our quality credentials include BIS/ISI, TESTEX and SITRA-related certifications or test reports, as applicable to the
              specific product and the requirements covered by each document.
            </p>
          </div>
        </div>
      </div>

      <div className={DIVIDER}>
        <h3 className={`${TITLE} mx-auto max-w-2xl text-center`}>
          11 advanced features. <span className="text-gradient">One commitment: her care.</span>
        </h3>
        <ol className="mx-auto mt-8 grid max-w-5xl gap-x-10 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3">
          {FEATURES_11.map((feature, index) => (
            <li key={feature} className="group flex items-baseline gap-3 border-b border-[#f0e6ee] py-3">
              <span className="font-display text-sm tabular-nums text-brand-500">{String(index + 1).padStart(2, "0")}</span>
              <span className="text-[0.9375rem] leading-snug text-ink-soft transition-colors group-hover:text-ink">{feature}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className={`${DIVIDER} mx-auto max-w-2xl text-center`}>
        <h3 className={TITLE}>She is precious. Her health is priceless.</h3>
        <p className={`${TEXT} mt-6`}>
          She is the daughter someone prayed for.
          <br />
          She is the mother who sacrifices without counting.
          <br />
          She is the wife who stands beside her family.
          <br />
          She is the woman who carries tomorrow’s hopes in her heart.
        </p>
        <p className={`${QUOTE} mt-6`}>She gives so much love to the world. Isn’t it time we gave her the care she deserves?</p>
        <p className={`${TEXT} mt-6`}>
          When choosing a sanitary napkin, choose with awareness. Choose with responsibility. Choose with love.
        </p>
        <p className={`${QUOTE} mt-10`}>Choose Care N Safe.</p>
        <p className="mt-10 flex items-center justify-center gap-2 text-[0.6875rem] font-bold uppercase tracking-[0.2em] text-ink">
          <Heart aria-hidden="true" className="h-3.5 w-3.5 fill-brand-500 text-brand-500" />
          Care N Safe
        </p>
        <p className={`${TITLE} mt-4`}>
          <span className="text-gradient">Care First. Safety Always.</span>
        </p>
        <p className="mt-6 text-lg font-bold leading-[1.6] text-ink">
          Menstruation is divine. Her health is precious. Her dignity is non-negotiable.
        </p>
        <p className="mt-6 text-sm text-ink-soft">
          Because caring for her is not just a choice. It is a responsibility.{" "}
          <Heart aria-hidden="true" className="inline h-3.5 w-3.5 -translate-y-px fill-brand-500 text-brand-500" />
        </p>
      </div>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4 lg:mt-12">
        <HomeSectionLink section="technology" className={`${BTN_PLUM} ${BTN_LG}`}>
          Explore the technology
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </HomeSectionLink>
        <Link
          to={FRONTEND_ROUTES.SHOP}
          className={`inline-flex items-center gap-1.5 rounded-btn px-2 py-3 text-sm font-bold text-ink underline-offset-4 transition-colors hover:text-brand-500 hover:underline ${FOCUS_RING}`}
        >
          Shop Care N Safe
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  </section>
);

export default WhySection;
