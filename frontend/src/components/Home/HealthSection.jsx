import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, HeartPulse, MessageCircleHeart } from "lucide-react";
import CycleCalculator from "../Health/CycleCalculator";
import SectionHead from "../common/SectionHead";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_MD, BTN_OUTLINE, CONTAINER } from "../../constants/customerTheme";

const POINTS = [
  { icon: HeartPulse, title: "Know your cycle", text: "Tracking turns a monthly surprise into something you can plan around." },
  { icon: BookOpen, title: "Understand your body", text: "Clear, judgement-free information about flow, pain, and what is worth a doctor’s time." },
  { icon: MessageCircleHeart, title: "Talk about it", text: "Silence is the reason so much goes unmanaged. We would rather start the conversation." },
];

const HealthSection = () => (
  <section id="health" aria-labelledby="health-title" className="relative overflow-hidden bg-white py-section">
    <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-20 h-96 w-96 rounded-full bg-brand-200/45 blur-3xl" />
    <div className={`${CONTAINER} relative`}>
      <div className="grid gap-12 lg:grid-cols-2 lg:items-end lg:gap-20">
        <div>
          <SectionHead
            id="health-title"
            number="10"
            eyebrow="Menstrual health"
            title="Menstrual health is more than a pad."
            lead="A product can keep you dry. It cannot answer the questions no one answered for you - so we build the tools and the information alongside it."
          />
          <Link to={FRONTEND_ROUTES.MENSTRUAL_HEALTH} className={`${BTN_OUTLINE} ${BTN_MD} mt-8`}>
            Read our health guides
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <ul className="grid gap-6 sm:grid-cols-3 lg:grid-cols-1">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-semibold text-ink">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-16">
        <CycleCalculator />
      </div>
    </div>
  </section>
);

export default HealthSection;
