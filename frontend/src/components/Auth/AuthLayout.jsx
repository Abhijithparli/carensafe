import { Link, useLocation } from "react-router-dom";
import StorePage from "../Layout/StorePage";
import SantaSleigh, { SANTA_BAND_SPACE } from "../Seasonal/SantaSleigh";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { FOCUS_RING } from "../../constants/customerTheme";
import { SITE } from "../../content/site";
import { useContent } from "../../hooks/common/useContent";
import { CHRISTMAS } from "../../utils/season";

// The line under the heading leads to the other of the two pages
const OTHER = {
  login: { question: "New here?", label: "Create an account", to: FRONTEND_ROUTES.SIGNUP },
  signup: { question: "Have an account already?", label: "Log in", to: FRONTEND_ROUTES.LOGIN },
};

// Login and signup: one white card with a photo beside the form (form only on phones and tablets). page: "login" | "signup".
const AuthLayout = ({ page, children }) => {
  const { title, image, imageDescription } = useContent(SITE, page);
  const { state } = useLocation();
  const { question, label, to } = OTHER[page];

  return (
    <StorePage>
      <div className={`relative ${CHRISTMAS ? SANTA_BAND_SPACE : ""}`}>
        {CHRISTMAS && <SantaSleigh />}
        <div className="mx-auto w-full max-w-[66rem] px-3 pb-12 pt-3 sm:px-6 sm:pt-6 lg:pb-16 lg:pt-10">
          <div className="grid rounded-[28px] bg-white p-2.5 shadow-card sm:p-3 lg:min-h-[36rem] lg:grid-cols-[22rem_minmax(0,1fr)] lg:rounded-[32px]">
            <div className="relative hidden overflow-hidden rounded-[22px] lg:block">
              <img src={image} alt={imageDescription} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            </div>

            <div className="mx-auto flex w-full max-w-[33rem] flex-col justify-center px-3 pb-6 pt-7 sm:px-8 sm:pb-10 sm:pt-9 lg:py-10">
              <h1 className="text-balance font-display text-[clamp(2.25rem,3.4vw,2.875rem)] leading-[1.05] text-ink">{title}</h1>
              {/* The return path (router state from the login gate) is kept when switching */}
              <p className="mb-7 mt-2 text-base text-ink-soft">
                {question}{" "}
                <Link
                  to={to}
                  state={state}
                  replace
                  className={`inline-flex min-h-10 items-center rounded-sm font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700 ${FOCUS_RING}`}
                >
                  {label}
                </Link>
              </p>
              {children}
            </div>
          </div>
        </div>
      </div>
    </StorePage>
  );
};

export default AuthLayout;
