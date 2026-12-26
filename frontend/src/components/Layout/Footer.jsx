import { Link } from "react-router-dom";
import SocialLinks from "../common/SocialLinks";
import { POLICIES, POLICY_SLUGS } from "../../content/policies";
import { SITE } from "../../content/site";
import { FRONTEND_ROUTES, SHOW_OUR_STORY, policyPath } from "../../constants/frontendRoutes";
import { CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { usePageContent } from "../../hooks/common/useContent";
import { phoneHref } from "../../utils/content";

const LINK = `rounded-sm transition-colors hover:text-brand-600 ${FOCUS_RING}`;

const HEADING = "font-sans text-sm font-bold text-ink";

const LinkList = ({ title, links }) => (
  <nav aria-label={title}>
    <h2 className={HEADING}>{title}</h2>
    <ul className="mt-2 sm:mt-4 sm:space-y-2.5">
      {links.map(({ label, to }) => (
        <li key={to}>
          <Link to={to} className={`inline-flex min-h-10 items-center text-sm sm:min-h-0 ${LINK}`}>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

const Footer = () => {
  const { brand, footer, menu } = usePageContent(SITE);
  const policies = usePageContent(POLICIES);
  const explore = [
    { label: menu.shop, to: FRONTEND_ROUTES.SHOP },
    ...(SHOW_OUR_STORY ? [{ label: menu.about, to: FRONTEND_ROUTES.ABOUT }] : []),
    { label: menu.health, to: FRONTEND_ROUTES.MENSTRUAL_HEALTH },
    { label: menu.discover, to: FRONTEND_ROUTES.DISCOVER },
    { label: footer.partnersLink, to: FRONTEND_ROUTES.AFFILIATE },
  ];
  const goodToKnow = [
    { label: "Track My Order", to: FRONTEND_ROUTES.TRACK_ORDER },
    ...POLICY_SLUGS.map((slug) => ({ label: policies[slug].title, to: policyPath(slug) })),
  ];

  return (
    <footer className="bg-cream text-sm text-ink-soft">
      <div className={`${CONTAINER} pb-8 pt-12 lg:pt-16`}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr] lg:gap-x-12">
          <div className="col-span-2 sm:col-span-1">
            <img src={brand.logo} alt={brand.companyName} loading="lazy" className="h-14 w-auto object-contain" />
            <p className="mt-4 max-w-[34ch] text-pretty leading-relaxed">{footer.tagline}</p>
            <SocialLinks className="mt-5" />
          </div>
          <LinkList title={footer.exploreTitle} links={explore} />
          <LinkList title={footer.policiesTitle} links={goodToKnow} />
          <div className="col-span-2 sm:col-span-1">
            <h2 className={HEADING}>
              <Link to={FRONTEND_ROUTES.CONTACT} className={LINK}>
                {menu.contact}
              </Link>
            </h2>
            <address className="mt-4 space-y-2.5 not-italic leading-relaxed">
              <p>
                <a href={phoneHref(brand.phone)} className={LINK}>
                  {brand.phone}
                </a>
              </p>
              <p>
                <a href={`mailto:${brand.email}`} className={`break-all ${LINK}`}>
                  {brand.email}
                </a>
              </p>
              <p>{brand.hours}</p>
              <p className="max-w-[32ch] text-pretty">{brand.address}</p>
            </address>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-[0.8125rem] sm:flex-row sm:justify-between lg:mt-14">
          <p>
            © {new Date().getFullYear()} {footer.copyright}
          </p>
          <p>{footer.payments}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
