import { Link } from "react-router-dom";
import { CreditCard, Mail, MapPin } from "lucide-react";
import SocialLinks from "../common/SocialLinks";
import { FRONTEND_ROUTES, policyPath } from "../../constants/frontendRoutes";
import { COMPANY } from "../../constants/company";
import { CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { POLICY_LIST } from "../../constants/policyList";

const COLUMNS = [
  {
    title: "Useful Links",
    links: [
      { label: "Products", to: FRONTEND_ROUTES.SHOP },
      { label: "Discover", to: FRONTEND_ROUTES.DISCOVER },
      { label: "About", to: FRONTEND_ROUTES.ABOUT },
      { label: "Contact", to: FRONTEND_ROUTES.CONTACT },
      { label: "Menstrual Health", to: FRONTEND_ROUTES.MENSTRUAL_HEALTH },
      { label: "Track My Order", to: FRONTEND_ROUTES.TRACK_ORDER },
      { label: "View Cart", to: FRONTEND_ROUTES.CART },
    ],
  },
  { title: "Policies", links: POLICY_LIST.map(({ slug, title }) => ({ label: title, to: policyPath(slug) })) },
  { title: "Affiliate Program", links: [{ label: "Join Affiliate Program", to: FRONTEND_ROUTES.AFFILIATE }] },
];

const Footer = () => (
  <footer className="mt-24 border-t border-line bg-cream font-semibold">
    <div className={`${CONTAINER} py-14`}>
      <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <img src="/brand/logo-mark.png" alt="Care N Safe" width={360} height={285} loading="lazy" className="h-[52px] w-auto lg:h-[60px]" />
          <p className="mt-4 max-w-xs text-sm text-ink-soft">
            Premium sanitary protection with 11-in-1 advanced technology - comfort, hygiene and confidence for every woman.
          </p>
          <div className="mt-5 space-y-2 text-sm text-ink-soft">
            <p className="flex max-w-xs items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
              {COMPANY.legalName}, {COMPANY.address}
            </p>
            <p className="flex items-center gap-2">
              <Mail aria-hidden="true" className="h-4 w-4 shrink-0 text-brand-500" />
              <a href={`mailto:${COMPANY.email}`} className={`rounded-sm hover:text-brand-500 ${FOCUS_RING}`}>
                {COMPANY.email}
              </a>
            </p>
          </div>
          <SocialLinks className="mt-5" />
        </div>

        {COLUMNS.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="mb-4 text-sm font-extrabold text-ink">{title}</h2>
            <ul className="sm:space-y-2.5">
              {links.map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className={`inline-flex min-h-11 items-center rounded-sm text-sm text-ink-soft transition-colors hover:text-brand-500 sm:min-h-0 ${FOCUS_RING}`}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 text-sm text-ink-soft sm:flex-row">
        <p>© {new Date().getFullYear()} Care N Safe. All Rights Reserved.</p>
        <p className="flex items-center gap-2">
          <CreditCard aria-hidden="true" className="h-4 w-4" />
          We accept: UPI · Cards · Net banking
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
