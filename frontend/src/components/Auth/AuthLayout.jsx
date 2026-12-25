import { Link, useLocation } from "react-router-dom";
import ContentIcon from "../common/ContentIcon";
import StorePage from "../Layout/StorePage";
import SantaSleigh, { SANTA_BAND_SPACE } from "../Seasonal/SantaSleigh";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { SITE } from "../../content/site";
import { useContent } from "../../hooks/common/useContent";
import { isCutout } from "../../utils/picture";
import { CHRISTMAS } from "../../utils/season";

const TABS = [
  { to: FRONTEND_ROUTES.LOGIN, label: "Log in" },
  { to: FRONTEND_ROUTES.SIGNUP, label: "Create account" },
];

// Login and signup: colour panel (from lg), and the form under Sign In / Sign Up tabs
const AuthLayout = ({ title, children }) => {
  const panel = useContent(SITE, "login");
  const { pathname, state } = useLocation();

  return (
    <StorePage>
      <div className={`relative ${CHRISTMAS ? SANTA_BAND_SPACE : ""}`}>
        {CHRISTMAS && <SantaSleigh />}
        <div className={`${CONTAINER} grid min-h-[70vh] gap-12 py-8 sm:py-14 lg:grid-cols-2`}>
          <aside className="relative hidden overflow-hidden rounded-panel bg-[linear-gradient(150deg,#d8408c_0%,#8a56d6_55%,#4a2b96_100%)] text-white lg:flex lg:flex-col">
            <div className="p-10 xl:p-12">
              <p className="display-md">{panel.title}</p>
              <p className="mt-3 max-w-[44ch] font-medium leading-relaxed">{panel.text}</p>
              <ul className="mt-6 grid gap-x-6 gap-y-3 xl:grid-cols-2">
                {panel.items.map(({ icon, text }, index) => (
                  <li key={index} className="flex items-center gap-3 font-semibold leading-snug">
                    <ContentIcon name={icon} className="h-5 w-5 shrink-0" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative min-h-80 flex-1">
              <img src={panel.image} alt="" className={`absolute inset-0 h-full w-full ${isCutout(panel.image) ? "object-contain object-bottom" : "object-cover"}`} />
            </div>
          </aside>

          <div className="mx-auto flex w-full max-w-md flex-col justify-center">
            <h1 className="sr-only">{title}</h1>
            {/* The return path (router state from the login gate) is kept when switching */}
            <nav aria-label="Account" className="mb-6 flex rounded-full bg-lavender p-1.5">
              {TABS.map(({ to, label }) => {
                const isActive = pathname === to;
                return (
                  <Link
                    key={to}
                    to={to}
                    state={state}
                    replace
                    aria-current={isActive ? "page" : undefined}
                    className={`flex-1 rounded-full py-2.5 text-center text-sm font-semibold transition-all ${FOCUS_RING} ${
                      isActive ? "bg-plum-800 text-white" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
            {children}
          </div>
        </div>
      </div>
    </StorePage>
  );
};

export default AuthLayout;
