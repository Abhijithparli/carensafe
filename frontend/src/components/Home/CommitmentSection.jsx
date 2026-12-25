import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, Heart, Recycle, Truck, Users } from "lucide-react";
import SectionHead from "../common/SectionHead";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_GRADIENT, BTN_LG, BTN_OUTLINE, CONTAINER } from "../../constants/customerTheme";

const COMMITMENTS = [
  { icon: BadgeCheck, title: "Verified, not asserted", text: "Lab-tested claims and disclosed materials on every pack." },
  { icon: Truck, title: "Delivered discreetly", text: "Plain packaging, tracked dispatch, no explanation owed to anyone." },
  { icon: Recycle, title: "Lighter on the planet", text: "Reduced-plastic packaging and responsible disposal guidance in every box." },
  { icon: Users, title: "Care that pays back", text: "Our partner programme lets women earn from the care they already recommend." },
];

const CommitmentSection = () => (
  <section id="commitment" aria-labelledby="commitment-title" className="relative overflow-hidden bg-lavender py-section">
    <div className={CONTAINER}>
      <SectionHead
        id="commitment-title"
        number="11"
        eyebrow="Our commitment"
        title="Care beyond the product."
        lead="What happens after the pack leaves us matters as much as what goes into it - how it arrives, how it is disposed of, and who benefits along the way."
      />
      <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {COMMITMENTS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex h-full flex-col rounded-card border border-line bg-white p-6 shadow-card">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-lavender text-iris-600">
              <Icon aria-hidden="true" className="h-5 w-5" />
            </span>
            <h3 className="mt-5 font-display text-2xl leading-snug text-ink">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid items-center gap-10 rounded-panel border border-line bg-white p-8 shadow-card sm:p-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <p className="eyebrow text-ink-soft">Partner programme</p>
          <h3 className="display-md mt-3 text-ink">Join the movement.</h3>
          <p className="mt-4 max-w-lg text-ink-soft">
            Celebrate womanhood with safety and dignity - and help the women around you choose better care. Grow with Care N Safe as a
            partner.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={FRONTEND_ROUTES.AFFILIATE} className={`${BTN_GRADIENT} ${BTN_LG}`}>
              Become a partner
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link to={FRONTEND_ROUTES.SHOP} className={`${BTN_OUTLINE} ${BTN_LG}`}>
              Shop now
            </Link>
          </div>
        </div>
        <div className="rounded-card bg-cream p-6 sm:p-8">
          <p className="flex items-start gap-3 font-display text-2xl leading-snug text-ink">
            <Heart aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 fill-current text-brand-500" />
            A meaningful mission. A future built together.
          </p>
          <p className="mt-5 leading-relaxed text-ink-soft">Serve women and celebrate motherhood with a team that shares the same purpose.</p>
          <p className="mt-3 text-ink">Let&apos;s make every woman&apos;s life safer!</p>
          <p className="text-gradient mt-6 font-display text-xl tracking-wide">JOIN THIS PRECIOUS MOVEMENT!</p>
        </div>
      </div>
    </div>
  </section>
);

export default CommitmentSection;
