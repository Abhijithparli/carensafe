import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowRight, Check } from "lucide-react";
import PageHero from "../../components/Layout/PageHero";
import StorePage from "../../components/Layout/StorePage";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_GRADIENT, BTN_MD, BTN_OUTLINE, CARD_SURFACE, CONTAINER } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const LEVELS = [
  {
    title: "Promoter",
    text: "Start your journey. Share the products you already recommend.",
    points: ["Personal referral link and code", "Rewards tracked in your wallet", "Your own partner dashboard"],
  },
  {
    title: "Area Manager",
    text: "Grow a local team and support the women in it.",
    points: ["Team of promoters", "See your team’s activity", "Team rewards"],
  },
  {
    title: "Regional Manager",
    text: "Lead multiple areas across your region.",
    points: ["Multi-area network", "Member dashboards", "Team rewards"],
  },
  {
    title: "Zonal Manager",
    text: "Look after an entire zone and mentor managers.",
    points: ["Zone-wide network", "Member dashboards", "Team rewards"],
  },
];

// Affiliate program: what partners can grow into. Joining is through the team (Contact), partners use the normal login.
const AffiliatePage = () => {
  const user = useSelector((state) => state.auth.user);
  const isLoggedIn = useSelector((state) => Boolean(state.token.accessToken));
  const isPartner = isLoggedIn && user?.accountType === "network";
  usePageTitle("Affiliate Program");

  return (
    <StorePage>
      <PageHero
        title="Join Our Affiliate Program"
        lead="Share the care you trust. Grow with Care N Safe as a Promoter, Area, Regional or Zonal Manager."
        crumbs={[{ label: "Affiliate" }]}
      />
      <div className={`${CONTAINER} py-12`}>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map(({ title, text, points }) => (
            <li key={title} className={`${CARD_SURFACE} flex flex-col p-6 transition-all hover:-translate-y-1 hover:shadow-glow`}>
              <h2 className="font-display text-lg text-ink">{title}</h2>
              <p className="mt-2 text-sm text-ink-soft">{text}</p>
              <ul className="mt-5 flex-1 space-y-2">
                {points.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-sm text-ink">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-teal-100 text-teal-600">
                      <Check aria-hidden="true" className="h-2.5 w-2.5" />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
              <Link to={FRONTEND_ROUTES.CONTACT} aria-label={`Get started as ${title}`} className={`${BTN_GRADIENT} ${BTN_MD} mt-6 w-full`}>
                Get Started
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-card border border-line bg-white/60 p-6 text-center sm:flex-row sm:text-left">
          <p className="text-ink-soft">
            {isPartner ? "You’re already a partner. Your team and rewards are in your profile." : "Already a partner? Log in to see your team and rewards."}
          </p>
          <Link to={isLoggedIn ? FRONTEND_ROUTES.PROFILE : FRONTEND_ROUTES.LOGIN} className={`${BTN_OUTLINE} ${BTN_MD}`}>
            {isLoggedIn ? "Go to my profile" : "Partner Login"}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <p className="mt-6 text-center text-xs text-ink-faint">Roles and rewards depend on the programme terms agreed when you join.</p>
      </div>
    </StorePage>
  );
};

export default AffiliatePage;
