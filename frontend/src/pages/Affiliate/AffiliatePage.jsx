import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowRight, Check } from "lucide-react";
import PageHero from "../../components/Layout/PageHero";
import StorePage from "../../components/Layout/StorePage";
import FadeIn from "../../components/common/FadeIn";
import { AFFILIATE } from "../../content/affiliate";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { BTN_GRADIENT, BTN_LG, BTN_MD, BTN_OUTLINE, CONTAINER } from "../../constants/customerTheme";
import { usePageContent } from "../../hooks/common/useContent";
import { usePageTitle } from "../../hooks/common/usePageTitle";

// Each role stands a step higher than the one before (from lg)
const STEP_UP = ["lg:mt-24", "lg:mt-16", "lg:mt-8", "lg:mt-0"];

// Partner programme. Joining is through the team (Contact), partners use the normal login. Texts: content/affiliate.js
const AffiliatePage = () => {
  const { hero, steps, roles, login } = usePageContent(AFFILIATE);
  const user = useSelector((state) => state.auth.user);
  const isLoggedIn = useSelector((state) => Boolean(state.token.accessToken));
  const isPartner = isLoggedIn && user?.accountType === "network";
  usePageTitle("Partner programme");

  return (
    <StorePage>
      <PageHero eyebrow={hero.eyebrow} title={hero.title} lead={hero.text} crumbs={[{ label: "Partners" }]}>
        <Link to={FRONTEND_ROUTES.CONTACT} className={`${BTN_GRADIENT} ${BTN_LG} mt-7 self-start`}>
          {roles.button}
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </PageHero>

      {steps.visible && (
        <section aria-labelledby="steps-title" className={`${CONTAINER} py-14 lg:py-18`}>
          <h2 id="steps-title" className="display-md text-ink">
            {steps.title}
          </h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.items.map(({ title, text }, index) => (
              <li key={index} className="border-t border-line pt-6">
                <span className="font-display text-[1.75rem] leading-none text-brand-500">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 font-display text-2xl text-ink">{title}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="roles-title" className={`${CONTAINER} py-14 lg:py-18`}>
        <h2 id="roles-title" className="display-md text-ink">
          {roles.title}
        </h2>
        <ul className="mt-8 grid items-end gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {roles.items.map(({ title, text, points }, index) => (
            <li key={index} className={`h-full ${STEP_UP[index] || ""}`}>
              <FadeIn delay={index * 0.08} className="h-full">
                <div className="surface surface-lift h-full rounded-card p-6">
                  <h3 className="font-display text-2xl text-ink">{title}</h3>
                  <p className="mt-2 text-ink-soft">{text}</p>
                  <ul className="mt-5 space-y-2.5 border-t border-line pt-5">
                    {points.map((point, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-ink">
                        <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </FadeIn>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-ink-soft">{roles.note}</p>

        <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-card bg-iris-100 p-7 text-center sm:flex-row sm:text-left">
          <p className="text-lg text-ink">{isPartner ? login.partnerText : login.guestText}</p>
          <Link to={isLoggedIn ? FRONTEND_ROUTES.PROFILE : FRONTEND_ROUTES.LOGIN} className={`${BTN_OUTLINE} ${BTN_MD}`}>
            {isLoggedIn ? login.memberButton : login.guestButton}
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </StorePage>
  );
};

export default AffiliatePage;
