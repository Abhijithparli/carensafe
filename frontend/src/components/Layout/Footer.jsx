import { Link } from "react-router-dom";
import { Clock, CreditCard, Mail, MapPin, Phone } from "lucide-react";
import SocialLinks from "../common/SocialLinks";
import { POLICIES, POLICY_SLUGS } from "../../content/policies";
import { SITE } from "../../content/site";
import { FRONTEND_ROUTES, policyPath } from "../../constants/frontendRoutes";
import { CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { usePageContent } from "../../hooks/common/useContent";
import { phoneHref } from "../../utils/content";

const LINK = `rounded-sm transition-colors hover:text-brand-600 ${FOCUS_RING}`;

const Footer = () => {
  const { brand, footer, menu } = usePageContent(SITE);
  const policies = usePageContent(POLICIES);
  const columns = [
    {
      title: footer.exploreTitle,
      links: [
        { label: menu.shop, to: FRONTEND_ROUTES.SHOP },
        { label: menu.about, to: FRONTEND_ROUTES.ABOUT },
        { label: menu.health, to: FRONTEND_ROUTES.MENSTRUAL_HEALTH },
        { label: menu.discover, to: FRONTEND_ROUTES.DISCOVER },
        { label: menu.contact, to: FRONTEND_ROUTES.CONTACT },
        { label: "Track My Order", to: FRONTEND_ROUTES.TRACK_ORDER },
      ],
    },
    { title: footer.policiesTitle, links: POLICY_SLUGS.map((slug) => ({ label: policies[slug].title, to: policyPath(slug) })) },
    { title: footer.partnersTitle, links: [{ label: footer.partnersLink, to: FRONTEND_ROUTES.AFFILIATE }] },
  ];
  const contacts = [
    { icon: Phone, text: brand.phone, href: phoneHref(brand.phone) },
    { icon: Mail, text: brand.email, href: `mailto:${brand.email}` },
    { icon: Clock, text: brand.hours },
    { icon: MapPin, text: `${brand.companyName}, ${brand.address}` },
  ].filter(({ text }) => text);

  return (
    <footer className="border-t border-line bg-cream text-ink-soft">
      <div className={`${CONTAINER} py-14`}>
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <img src={brand.logo} alt={brand.companyName} loading="lazy" className="h-[60px] w-auto object-contain" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed">{footer.tagline}</p>
            <ul className="mt-5 space-y-2.5 text-sm">
              {contacts.map(({ icon: Icon, text, href }) => (
                <li key={text} className="flex max-w-xs items-start gap-2.5">
                  <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  {href ? (
                    <a href={href} className={`break-all ${LINK}`}>
                      {text}
                    </a>
                  ) : (
                    text
                  )}
                </li>
              ))}
            </ul>
            <SocialLinks className="mt-6" />
          </div>

          {columns.map(({ title, links }, index) => (
            <nav key={index} aria-label={title}>
              <h2 className="mb-4 font-sans text-sm font-extrabold text-ink">{title}</h2>
              <ul className="sm:space-y-2.5">
                {links.map(({ label, to }) => (
                  <li key={to}>
                    <Link to={to} className={`inline-flex min-h-11 items-center text-sm sm:min-h-0 ${LINK}`}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 text-center text-sm sm:flex-row">
          <p>
            © {new Date().getFullYear()} {footer.copyright}
          </p>
          <p className="flex items-center gap-2">
            <CreditCard aria-hidden="true" className="h-4 w-4" />
            {footer.payments}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
