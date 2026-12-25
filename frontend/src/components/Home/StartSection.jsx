import { Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import RuleEyebrow from "../common/RuleEyebrow";
import { useShippingOfferData } from "../../hooks/Store/StoreHooks";
import { offerBarLabel } from "../../utils/shippingOffer";
import { COMPANY } from "../../constants/company";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_GHOST_LIGHT, BTN_GRADIENT, BTN_LG, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";

const StartSection = () => {
  const shippingOffer = useShippingOfferData();
  return (
    <section id="start" aria-labelledby="start-title" className="relative overflow-hidden bg-cream pt-18 sm:pt-24 lg:pt-28">
      <div className={CONTAINER}>
        <div className="relative overflow-hidden rounded-panel bg-plum-800 bg-[radial-gradient(60%_70%_at_4%_0%,rgba(233,79,155,0.28),transparent_62%),radial-gradient(52%_60%_at_96%_92%,rgba(154,109,232,0.26),transparent_68%)] text-cream shadow-card">
          <div className="grid items-center gap-10 p-8 sm:p-12 lg:grid-cols-12 lg:gap-6 lg:p-16">
            <div className="lg:col-span-7">
              <RuleEyebrow tone="dark">Care N Safe</RuleEyebrow>
              <h2 id="start-title" className="mt-6 font-display text-[clamp(2.5rem,9vw,3.25rem)] leading-[1.02] lg:text-[clamp(3rem,4.4vw,4rem)]">
                Choose care.
                <br />
                Choose comfort.
                <br />
                <span className="text-gradient">Choose confidence.</span>
              </h2>
              <p className="mt-7 max-w-md text-lg leading-relaxed text-cream/75">
                Nine layers of protection, eleven technologies, and none of the compromises you have been asked to accept every month.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link to={FRONTEND_ROUTES.SHOP} className={`${BTN_GRADIENT} ${BTN_LG}`}>
                  Shop the collection
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
                <Link to={FRONTEND_ROUTES.CONTACT} className={`${BTN_GHOST_LIGHT} ${BTN_LG}`}>
                  Talk to us
                </Link>
              </div>
              <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-cream/60">
                <Phone aria-hidden="true" className="h-3.5 w-3.5" />
                <a href={COMPANY.phoneHref} className={`rounded-sm hover:text-cream ${FOCUS_RING}`}>
                  {COMPANY.phoneDisplay}
                </a>
                <span aria-hidden="true" className="text-cream/25">
                  ·
                </span>
                {COMPANY.hours}
              </p>
            </div>
            <div className="relative lg:col-span-5">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[85%] w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/25 blur-3xl"
              />
              <img
                src="/brand/hero-pack.webp"
                alt=""
                width={820}
                height={584}
                loading="lazy"
                className="relative mx-auto w-full max-w-sm drop-shadow-2xl lg:max-w-none"
              />
            </div>
          </div>
          <div className="border-t border-cream/10 bg-plum-900/40 px-8 py-5 sm:px-12 lg:px-16">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-blush/70">Running now</span>
              <span className="rounded-full border border-cream/12 bg-cream/6 px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-cream/75">
                {offerBarLabel(shippingOffer)}
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StartSection;
