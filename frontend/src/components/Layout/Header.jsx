import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { AnimatePresence, LazyMotion, domAnimation } from "framer-motion";
import { SITE } from "../../content/site";
import { useContent } from "../../hooks/common/useContent";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import LogoutDialog from "../common/LogoutDialog";
import { SHELL } from "../../constants/customerTheme";
import AnnouncementBar from "./HeaderParts/AnnouncementBar";
import NavLinks from "./HeaderParts/NavLinks";
import HeaderActions from "./HeaderParts/HeaderActions";
import SearchPanel from "./HeaderParts/SearchPanel";
import MenuSheet from "./HeaderParts/MenuSheet";
import TabBar from "./HeaderParts/TabBar";
import { FOCUS_RING } from "./HeaderParts/navConfig";
import { usePrefetchShop } from "../../hooks/Shop/ShopHooks";
import { runWhenIdle } from "../../utils/idle";
import { CHRISTMAS } from "../../utils/season";
import Snowfall from "../Seasonal/Snowfall";
import ChristmasLights from "../Seasonal/ChristmasLights";
import SantaHat from "../Seasonal/SantaHat";

const SEARCH_ID = "header-search";
const MENU_ID = "menu-sheet";

export const Header = () => {
  const { pathname } = useLocation();
  const { logo, companyName } = useContent(SITE, "brand");

  const accessToken = useSelector((s) => s.token.accessToken);
  const user = useSelector((s) => s.auth.user);
  const isLoggedIn = Boolean(accessToken);

  // A full-width bar at the top of the page; once it sticks to the window it becomes a floating glass bar
  const headerRef = useRef(null);
  const [isFloating, setIsFloating] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close overlays on route change (state adjusted during render, no effect needed)
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsSearchOpen(false);
    setIsMenuOpen(false);
  }

  useEffect(() => {
    // Re-renders only when it changes, not on every scroll pixel. The announcement bar scrolls away first
    const handleScroll = () => setIsFloating(window.scrollY > 10 && headerRef.current.getBoundingClientRect().top <= 0);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Warm the default shop view while idle, so the Shop link opens with products already loaded
  const prefetchShop = usePrefetchShop();
  useEffect(() => runWhenIdle(() => prefetchShop()), [prefetchShop]);

  const closeSearch = useCallback(() => setIsSearchOpen(false), []);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  // The Logout in the menus asks first; LogoutDialog then calls the API and clears everything (useLogout)
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const handleLogout = () => setIsLogoutOpen(true);

  return (
    <LazyMotion features={domAnimation} strict>
      <a
        href="#main"
        className="sr-only z-[200] rounded-btn bg-plum-800 px-4 py-3 text-sm font-semibold text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      {CHRISTMAS && (
        <>
          <ChristmasLights />
          <Snowfall />
        </>
      )}

      <header
        ref={headerRef}
        data-site-header
        className="pointer-events-none sticky top-0 z-[100]"
      >
        <div
          aria-hidden="true"
          className={`absolute inset-0 border-b border-line bg-white/95 transition-opacity duration-300 ${isFloating ? "opacity-0" : ""}`}
        />
        <div className={`pointer-events-auto relative transition-transform duration-500 ease-glide ${isFloating ? "translate-y-2.5 sm:translate-y-3" : ""}`}>
          {/* The glass is its own layer: blur on the header itself would stop the panels inside it from being frosted too */}
          <div
            aria-hidden="true"
            className={`glass pointer-events-none absolute inset-x-2 inset-y-1.5 mx-auto max-w-[1580px] rounded-[22px] bg-white/45 shadow-[0_18px_44px_-22px_rgba(80,40,96,0.5)] transition-opacity duration-500 sm:inset-x-4 ${
              isFloating ? "" : "opacity-0"
            }`}
          />
          <div className={`${SHELL} relative flex h-[76px] items-center justify-between gap-4 lg:h-[82px]`}>
            <Link
              to={isLoggedIn ? FRONTEND_ROUTES.HOME : FRONTEND_ROUTES.LANDING}
              aria-label={`${companyName} home`}
              className={`relative flex-shrink-0 rounded-xl ${FOCUS_RING}`}
            >
              <img src={logo} alt={companyName} width={360} height={285} className="h-[50px] w-auto transition-transform duration-500 ease-glide hover:scale-105 lg:h-[56px]" />
              {CHRISTMAS && <SantaHat className="absolute -left-2.5 -top-2 h-6 w-7 -rotate-[18deg]" />}
            </Link>

            <NavLinks isLoggedIn={isLoggedIn} isFloating={isFloating} />

            <HeaderActions
              isLoggedIn={isLoggedIn}
              user={user}
              isSearchOpen={isSearchOpen}
              searchId={SEARCH_ID}
              onToggleSearch={() => setIsSearchOpen((open) => !open)}
              onLogout={handleLogout}
            />

            <AnimatePresence>
              {isSearchOpen && <SearchPanel key="search" id={SEARCH_ID} onClose={closeSearch} />}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* No tabs while paying: the page has its own button at the bottom */}
      {pathname !== FRONTEND_ROUTES.CHECKOUT && (
        <TabBar isLoggedIn={isLoggedIn} isMenuOpen={isMenuOpen} menuId={MENU_ID} onOpenMenu={() => setIsMenuOpen(true)} />
      )}

      {/* Rendered outside <header>, whose stacking context would keep it under the page's own overlays */}
      <AnimatePresence>
        {isMenuOpen && <MenuSheet key="menu" id={MENU_ID} isLoggedIn={isLoggedIn} user={user} onClose={closeMenu} onLogout={handleLogout} />}
      </AnimatePresence>

      <LogoutDialog open={isLogoutOpen} onClose={() => setIsLogoutOpen(false)} />
    </LazyMotion>
  );
};

export default Header;
