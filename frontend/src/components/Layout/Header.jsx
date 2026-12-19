import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useSelector } from "react-redux";
import { AnimatePresence, LazyMotion, domAnimation } from "framer-motion";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import LogoutDialog from "../common/LogoutDialog";
import { CONTAINER } from "../../constants/customerTheme";
import AnnouncementBar from "./HeaderParts/AnnouncementBar";
import NavLinks from "./HeaderParts/NavLinks";
import HeaderActions from "./HeaderParts/HeaderActions";
import SearchPanel from "./HeaderParts/SearchPanel";
import MobileDrawer from "./HeaderParts/MobileDrawer";
import MobileBottomNav from "./MobileBottomNav";
import { FOCUS_RING, isAuthPage } from "./HeaderParts/navConfig";
import { usePrefetchShop } from "../../hooks/Shop/ShopHooks";
import { runWhenIdle } from "../../utils/idle";
import { CHRISTMAS } from "../../utils/season";
import Snowfall from "../Seasonal/Snowfall";
import ChristmasLights from "../Seasonal/ChristmasLights";
import SantaHat from "../Seasonal/SantaHat";

const SEARCH_ID = "header-search";
const DRAWER_ID = "header-mobile-drawer";

// Login / signup on phones: just a way back and the logo, so the form gets the whole screen
const AuthMobileBar = () => {
  const navigate = useNavigate();
  // Back within the app when there is history (React Router counts it in history.state.idx), else the landing page
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(FRONTEND_ROUTES.LANDING));

  return (
    <div className="grid h-14 grid-cols-[44px_1fr_44px] items-center px-3 md:hidden">
      <button
        type="button"
        onClick={goBack}
        aria-label="Go back"
        className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-[#1e1a3a] hover:bg-pink-50 hover:text-[#d6008a] transition-colors ${FOCUS_RING}`}
      >
        <ArrowLeft size={22} aria-hidden="true" />
      </button>
      <Link to={FRONTEND_ROUTES.LANDING} aria-label="Care N Safe home" className={`justify-self-center rounded-lg ${FOCUS_RING}`}>
        <img src="/logo.webp" alt="Care N Safe" width={62} height={40} className="h-9 w-[56px] object-contain" />
      </Link>
    </div>
  );
};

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

  // Login / signup: phones get AuthMobileBar instead of the announcement bar and the capsule
  const onAuthPage = isAuthPage(pathname);
  const desktopOnly = onAuthPage ? "hidden md:block" : "";

  return (
    <LazyMotion features={domAnimation} strict>
      {onAuthPage && <AuthMobileBar />}
      <AnnouncementBar className={desktopOnly} />
      {CHRISTMAS && (
        <>
          <ChristmasLights className={onAuthPage ? "hidden md:block" : ""} />
          <Snowfall />
        </>
      )}

      {/* Floating capsule: 1px gradient border wrapper around a frosted white body */}
      <header className={`sticky top-3 z-[100] mt-3 ${desktopOnly}`}>
        <div className={CONTAINER}>
          <div className="relative">
            <div
              className={`rounded-[22px] bg-gradient-to-r from-violet-200/80 via-pink-200/80 to-violet-200/80 p-px transition-shadow duration-300 ${
                isScrolled
                  ? "shadow-[0_16px_40px_-18px_rgba(59,42,138,0.4)]"
                  : "shadow-[0_10px_30px_-22px_rgba(59,42,138,0.3)]"
              }`}
            >
              <div
                className={`flex h-16 items-center justify-between gap-4 rounded-[21px] px-4 backdrop-blur-md transition-colors duration-300 lg:px-5 ${
                  isScrolled ? "bg-white/95" : "bg-white/80"
                }`}
              >
                <Link
                  to={isLoggedIn ? FRONTEND_ROUTES.HOME : FRONTEND_ROUTES.LANDING}
                  aria-label="Care N Safe home"
                  className={`relative flex-shrink-0 rounded-lg ${FOCUS_RING}`}
                >
                  <img src="/logo.webp" alt="Care N Safe" width={62} height={40} className="h-10 w-[62px] object-contain" />
                  {CHRISTMAS && <SantaHat className="absolute -left-2.5 -top-3 h-6 w-7 -rotate-[18deg]" />}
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
              </div>
            </div>

            <AnimatePresence>
              {isSearchOpen && <SearchPanel key="search" id={SEARCH_ID} onClose={closeSearch} />}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Rendered outside <header>: the capsule's backdrop-blur would otherwise trap position:fixed */}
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
      <MobileBottomNav />
    </LazyMotion>
  );
};

export default Header;
