import { Link, useLocation } from "react-router-dom";
import { Lock, Mail, PackageSearch, Sparkles } from "lucide-react";
import StorePage from "../Layout/StorePage";
import SantaSleigh, { SANTA_BAND_SPACE } from "../Seasonal/SantaSleigh";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { CONTAINER, FOCUS_RING } from "../../constants/customerTheme";
import { CHRISTMAS } from "../../utils/season";

const POINTS = [
  { icon: Mail, text: "Email sign-in, verified by a one-time code" },
  { icon: PackageSearch, text: "Track, cancel or return your orders" },
  { icon: Sparkles, text: "Referral rewards & member offers" },
  { icon: Lock, text: "Your details stay private" },
];

const TABS = [
  { to: FRONTEND_ROUTES.LOGIN, label: "Sign In", hint: "Existing Customer" },
  { to: FRONTEND_ROUTES.SIGNUP, label: "Sign Up", hint: "New Customer" },
];

// Login and signup: gradient welcome panel (from lg), and the form under Sign In / Sign Up tabs
const AuthLayout = ({ title, children }) => {
  const { pathname, state } = useLocation();

  return (
    <StorePage>
      <div className={`relative ${CHRISTMAS ? SANTA_BAND_SPACE : ""}`}>
        {CHRISTMAS && <SantaSleigh />}
        <div className={`${CONTAINER} grid min-h-[70vh] gap-12 py-8 sm:py-14 lg:grid-cols-2`}>
          <aside className="relative hidden overflow-hidden rounded-panel bg-brand-gradient p-12 text-white lg:flex lg:flex-col lg:justify-center">
            <span aria-hidden="true" className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/10" />
            <span aria-hidden="true" className="absolute -bottom-16 left-0 h-72 w-72 rounded-full bg-white/10" />
            <p className="relative font-display text-3xl">Welcome to Care N Safe</p>
            <p className="relative mt-3 max-w-sm">
              Sign in with your email and password. First time? We verify you with a one-time code. Track orders, save your favourites, and
              earn rewards.
            </p>
            <ul className="relative mt-8 space-y-4">
              {POINTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white/15">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </aside>

          <div className="mx-auto flex w-full max-w-md flex-col justify-center">
            <h1 className="sr-only">{title}</h1>
            {/* The return path (router state from the login gate) is kept when switching */}
            <nav aria-label="Account" className="mb-6 flex rounded-full border border-line bg-cream p-1">
              {TABS.map(({ to, label, hint }) => {
                const isActive = pathname === to;
                return (
                  <Link
                    key={to}
                    to={to}
                    state={state}
                    replace
                    aria-current={isActive ? "page" : undefined}
                    className={`flex-1 rounded-full py-2.5 text-center text-sm font-semibold transition-all ${FOCUS_RING} ${
                      isActive ? "bg-brand-gradient text-white shadow-glow" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {label}
                    <span className="hidden sm:inline"> ({hint})</span>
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
