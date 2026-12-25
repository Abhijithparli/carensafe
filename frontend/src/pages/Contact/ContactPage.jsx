import { Clock, Mail, MapPin, Phone, Share2 } from "lucide-react";
import ContactForm from "../../components/Contact/ContactForm";
import PageHero from "../../components/Layout/PageHero";
import StorePage from "../../components/Layout/StorePage";
import SocialLinks from "../../components/common/SocialLinks";
import TextLink from "../../components/common/TextLink";
import { CONTACT } from "../../content/contact";
import { SITE } from "../../content/site";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { CARD_SURFACE, CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { useContent, usePageContent } from "../../hooks/common/useContent";
import { phoneHref } from "../../utils/content";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const InfoCard = ({ icon: Icon, label, children }) => (
  <li className={`${CARD_SURFACE} surface-lift flex items-start gap-4 p-6`}>
    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
      <Icon aria-hidden="true" className="h-6 w-6" />
    </span>
    <div className="min-w-0 self-center">
      <p className="text-sm font-semibold text-ink">{label}</p>
      <div className="mt-0.5 break-words text-sm text-ink-soft">{children}</div>
    </div>
  </li>
);

// Contact: ways to reach us + the message form (emailed to the team inbox)
const ContactPage = () => {
  const { hero, details, form } = usePageContent(CONTACT);
  const brand = useContent(SITE, "brand");
  usePageTitle("Contact Us");

  const items = [
    { icon: MapPin, label: details.address, value: brand.address, href: brand.mapLink, external: true },
    { icon: Phone, label: details.phone, value: brand.phone, href: phoneHref(brand.phone) },
    { icon: Phone, label: details.phone2, value: brand.phone2, href: phoneHref(brand.phone2) },
    { icon: Mail, label: details.email, value: brand.email, href: `mailto:${brand.email}` },
    { icon: Clock, label: details.hours, value: brand.hours },
  ].filter(({ value }) => value);

  return (
    <StorePage>
      <PageHero
        title={hero.title}
        lead={hero.text}
        crumbs={[{ label: "Contact" }]}
      />
      <div className={`${CONTAINER} grid gap-10 py-16 lg:grid-cols-[1fr_1.2fr] lg:items-start`}>
        <ul className="grid gap-4">
          {items.map(({ icon, label, value, href, external }) => (
            <InfoCard key={value} icon={icon} label={label}>
              {href ? (
                <a
                  href={href}
                  {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                  className={`rounded-sm hover:text-brand-500 ${FOCUS_RING}`}
                >
                  {value}
                </a>
              ) : (
                value
              )}
            </InfoCard>
          ))}
          <InfoCard icon={Share2} label={details.social}>
            <div className="mt-2">
              <SocialLinks />
            </div>
          </InfoCard>
        </ul>

        <section aria-labelledby="contact-form-title" className={`${CARD_SURFACE} relative order-first p-6 sm:p-8 lg:order-none`}>
          <h2 id="contact-form-title" className="font-display text-2xl text-ink">
            {form.title}
          </h2>
          <p className="mb-6 mt-1 text-sm text-ink-soft">{form.text}</p>
          <ContactForm />
          <TextLink to={FRONTEND_ROUTES.TRACK_ORDER} className="mt-6">
            {form.trackLink}
          </TextLink>
        </section>
      </div>
    </StorePage>
  );
};

export default ContactPage;
