import { useId } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowRight, SearchX } from "lucide-react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { CONTAINER, FOCUS_RING, PAGE_BACKGROUND, PINK_BUTTON } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

/**
 * Any URL that isn't a page. Also shown for admin pages without an admin session, so visitors can't tell that an
 * admin area exists (the API checks admin access on every request regardless).
 */
const NotFoundPage = () => {
  const headingId = useId();
  const isLoggedIn = useSelector((s) => Boolean(s.token.accessToken));

  usePageTitle("Page not found");

  return (
    <div className={`min-h-screen flex flex-col font-sans ${PAGE_BACKGROUND}`}>
      <Header />

      <main className={`flex-1 ${CONTAINER} py-12 sm:py-16`}>
        <section
          aria-labelledby={headingId}
          className="mx-auto flex max-w-[560px] flex-col items-center rounded-2xl border border-pink-100 bg-white px-6 py-12 text-center shadow-[0_4px_18px_-12px_rgba(59,42,138,0.18)] sm:px-10"
        >
          <span className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#fff5fa] text-[#d6008a]">
            <SearchX size={34} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="inline-flex items-center rounded-full border border-pink-100 bg-white px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#d6008a]">
            404
          </span>
          <h1
            id={headingId}
            className="mt-3 text-[26px] font-extrabold leading-tight tracking-tight text-[#1e1a3a] sm:text-[32px]"
          >
            Page <span className="font-accent font-medium italic text-[#d6008a]">not found</span>
          </h1>
          <p className="mt-2 max-w-[400px] text-[14px] leading-relaxed text-slate-500">
            The page you're looking for doesn't exist or may have moved. Let's get you back on track.
          </p>
          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              to={FRONTEND_ROUTES.SHOP}
              className={`inline-flex h-11 items-center gap-2 rounded-full px-6 text-[14px] font-bold ${PINK_BUTTON} ${FOCUS_RING}`}
            >
              Continue Shopping <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              to={isLoggedIn ? FRONTEND_ROUTES.HOME : FRONTEND_ROUTES.LANDING}
              className={`inline-flex h-11 items-center rounded-full border border-pink-200 bg-white px-5 text-[14px] font-bold text-[#d6008a] hover:bg-[#fff5fa] hover:text-[#9d0063] transition-colors ${FOCUS_RING}`}
            >
              Back to Home
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default NotFoundPage;
