import { Link, useLocation } from "react-router-dom";
import { CircleUser, House, Menu, ShoppingBag, Store } from "lucide-react";
import CountBadge from "./CountBadge";
import { FOCUS_RING } from "./navConfig";
import { FRONTEND_ROUTES } from "../../../constants/frontendRoutes";
import { SITE } from "../../../content/site";
import { useContent } from "../../../hooks/common/useContent";
import { useCartCount } from "../../../hooks/Cart/CartHooks";
import { stripMarkers } from "../../../utils/siteEditor";

const TAB = `group flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] leading-[1.4] transition-colors duration-300 ${FOCUS_RING}`;
const ACTIVE = "font-bold text-brand-600";
const INACTIVE = "font-semibold text-ink-soft";

const TabContent = ({ icon: Icon, label, isActive, count }) => (
  <>
    <span
      className={`relative grid h-8 w-14 place-items-center rounded-full transition-all duration-300 ease-glide group-active:scale-90 ${
        isActive ? "bg-brand-gradient text-white shadow-[0_8px_18px_-6px_rgba(233,79,155,0.75)]" : ""
      }`}
    >
      <Icon aria-hidden="true" className="h-[1.375rem] w-[1.375rem]" strokeWidth={isActive ? 2 : 1.75} />
      <CountBadge count={count} className="right-1.5 -top-0.5" />
    </span>
    <span className="max-w-full truncate px-0.5">{label}</span>
  </>
);

/**
 * App-style tabs at the bottom of the screen (below xl, where the header has no links): a floating glass bar.
 * Its height is --tab-bar in index.css: anything else fixed to the bottom has to sit above it.
 */
const TabBar = ({ isLoggedIn, isMenuOpen, menuId, onOpenMenu }) => {
  const { pathname } = useLocation();
  const names = useContent(SITE, "menu");
  const { data: cartCount = 0 } = useCartCount();
  const isUnder = (path) => pathname === path || pathname.startsWith(`${path}/`);

  const tabs = [
    {
      icon: House,
      label: stripMarkers(names.home),
      to: isLoggedIn ? FRONTEND_ROUTES.HOME : FRONTEND_ROUTES.LANDING,
      isActive: pathname === FRONTEND_ROUTES.LANDING || pathname === FRONTEND_ROUTES.HOME,
    },
    { icon: Store, label: stripMarkers(names.shop), to: FRONTEND_ROUTES.SHOP, isActive: isUnder(FRONTEND_ROUTES.SHOP) || pathname.startsWith("/product/") },
    { icon: ShoppingBag, label: "Cart", to: FRONTEND_ROUTES.CART, isActive: isUnder(FRONTEND_ROUTES.CART), count: cartCount },
    {
      icon: CircleUser,
      label: isLoggedIn ? "Account" : "Sign In",
      to: isLoggedIn ? FRONTEND_ROUTES.PROFILE : FRONTEND_ROUTES.LOGIN,
      isActive: isUnder(FRONTEND_ROUTES.PROFILE) || pathname.startsWith("/orders/"),
    },
  ];

  // Tapping the tab you are on goes back to the top, as in an app
  const handleTab = (event, to) => {
    if (pathname !== to) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav
      aria-label="Main tabs"
      data-tab-bar
      className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[95] mx-auto max-w-[30rem] rounded-[26px] bg-white/75 shadow-[0_20px_44px_-16px_rgba(42,22,87,0.5)] xl:hidden"
    >
      <div className="flex h-[4.25rem] items-center px-2">
        {tabs.map(({ to, isActive, ...tab }) => (
          <Link
            key={to}
            to={to}
            onClick={(event) => handleTab(event, to)}
            aria-current={isActive ? "page" : undefined}
            aria-label={tab.count ? `${tab.label}, ${tab.count} ${tab.count === 1 ? "item" : "items"}` : undefined}
            className={`${TAB} ${isActive && !isMenuOpen ? ACTIVE : INACTIVE}`}
          >
            <TabContent {...tab} isActive={isActive && !isMenuOpen} />
          </Link>
        ))}
        <button
          type="button"
          onClick={onOpenMenu}
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          aria-controls={menuId}
          className={`${TAB} ${isMenuOpen ? ACTIVE : INACTIVE}`}
        >
          <TabContent icon={Menu} label="Menu" isActive={isMenuOpen} />
        </button>
      </div>
    </nav>
  );
};

export default TabBar;
