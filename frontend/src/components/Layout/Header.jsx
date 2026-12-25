import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { AnimatePresence, LazyMotion, domAnimation } from "framer-motion";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import LogoutDialog from "../common/LogoutDialog";
import { SHELL } from "../../constants/customerTheme";
import AnnouncementBar from "./HeaderParts/AnnouncementBar";
import NavLinks from "./HeaderParts/NavLinks";
import HeaderActions from "./HeaderParts/HeaderActions";
import SearchPanel from "./HeaderParts/SearchPanel";
import MobileDrawer from "./HeaderParts/MobileDrawer";
import { FOCUS_RING } from "./HeaderParts/navConfig";
import { usePrefetchShop } from "../../hooks/Shop/ShopHooks";
import { runWhenIdle } from "../../utils/idle";
import { CHRISTMAS } from "../../utils/season";
import Snowfall from "../Seasonal/Snowfall";
import ChristmasLights from "../Seasonal/ChristmasLights";
import SantaHat from "../Seasonal/SantaHat";

const SEARCH_ID = "header-search";
const DRAWER_ID = "header-mobile-drawer";

export const Header = () => {
  const { pathname } = useLocation();

  const accessToken = useSelector((s) => s.token.accessToken);
  const user = useSelector((s) => s.auth.user);
  const isLoggedIn = Boolean(accessToken);

  const [isScrolled, setIsScrolled] = useState(false);
  const isScrolledRef = useRef(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Close overlays on route change (state adjusted during render, no effect needed)
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setIsSearchOpen(false);
    setIsDrawerOpen(false);
  }

  // Only re-render when crossing the threshold, not on every scroll pixel
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 10;
      if (scrolled !== isScrolledRef.current) {
        isScrolledRef.current = scrolled;
        setIsScrolled(scrolled);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Warm the default shop view while idle, so the Shop link opens with products already loaded
  const prefetchShop = usePrefetchShop();
  useEffect(() => runWhenIdle(() => prefetchShop()), [prefetchShop]);

  const closeSearch = useCallback(() => setIsSearchOpen(false), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  // The menu / drawer Logout asks first; LogoutDialog then calls the API and clears everything (useLogout)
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
        className={`sticky top-0 z-[100] border-b border-plum-800/7 transition-colors duration-300 ${
          isScrolled ? "bg-[#fffdfc]/88 backdrop-blur-lg" : "bg-[#fffdfc]"
        }`}
      >
        <div className={`${SHELL} relative flex h-[72px] items-center justify-between gap-4 lg:h-[76px]`}>
          <Link
            to={isLoggedIn ? FRONTEND_ROUTES.HOME : FRONTEND_ROUTES.LANDING}
            aria-label="Care N Safe home"
            className={`relative flex-shrink-0 rounded-xl ${FOCUS_RING}`}
          >
            <img src="/brand/logo-mark.png" alt="Care N Safe" width={360} height={285} className="h-[52px] w-auto lg:h-[60px]" />
            {CHRISTMAS && <SantaHat className="absolute -left-2.5 -top-2 h-6 w-7 -rotate-[18deg]" />}
          </Link>

          <NavLinks isLoggedIn={isLoggedIn} />

          <HeaderActions
            isLoggedIn={isLoggedIn}
            user={user}
            isSearchOpen={isSearchOpen}
            searchId={SEARCH_ID}
            onToggleSearch={() => setIsSearchOpen((open) => !open)}
            isDrawerOpen={isDrawerOpen}
            drawerId={DRAWER_ID}
            onOpenDrawer={() => setIsDrawerOpen(true)}
            onLogout={handleLogout}
          />

          <AnimatePresence>
            {isSearchOpen && <SearchPanel key="search" id={SEARCH_ID} onClose={closeSearch} />}
          </AnimatePresence>
        </div>
      </header>

      {/* Rendered outside <header>: the header's backdrop-blur would otherwise trap position:fixed */}
      <AnimatePresence>
        {isDrawerOpen && (
          <MobileDrawer
            key="drawer"
            id={DRAWER_ID}
            isLoggedIn={isLoggedIn}
            user={user}
            onClose={closeDrawer}
            onLogout={handleLogout}
          />
        )}
      </AnimatePresence>

      <LogoutDialog open={isLogoutOpen} onClose={() => setIsLogoutOpen(false)} />
    </LazyMotion>
  );
};

export default Header;
