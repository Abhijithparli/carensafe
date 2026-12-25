import { useId } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowRight } from "lucide-react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import { SITE } from "../../content/site";
import { useContent } from "../../hooks/common/useContent";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import { CONTAINER, FOCUS_RING, PAGE_BACKGROUND, PINK_BUTTON } from "../../constants/customerTheme";
import { usePageTitle } from "../../hooks/common/usePageTitle";

/**
 * Any URL that isn't a page. Also shown for admin pages without an admin session, so visitors can't tell that an
 * admin area exists (the API checks admin access on every request regardless).
 */
const NotFoundPage = () => {
  const { title, text, shopButton, homeButton, image } = useContent(SITE, "notFound");
  const headingId = useId();
  const isLoggedIn = useSelector((s) => Boolean(s.token.accessToken));

  usePageTitle("Page not found");

  return (
    <div className={`relative isolate min-h-screen flex flex-col font-sans ${PAGE_BACKGROUND}`}>
      <Header />

      <main className={`flex-1 ${CONTAINER} py-12 sm:py-16`}>
        <section
          aria-labelledby={headingId}
          className="mx-auto flex max-w-[560px] flex-col items-center rounded-card surface px-6 py-12 text-center sm:px-10"
        >
          <img src={image} alt="" className="mb-6 w-56 -rotate-6" />
          <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.18em] text-brand-600">
            404
          </span>
          <h1
            id={headingId}
            className="mt-3 text-[26px] font-display leading-tight text-ink sm:text-[32px]"
          >
            {title}
          </h1>
          <p className="mt-2 max-w-[400px] text-[14px] leading-relaxed text-ink-soft">
            {text}
          </p>
          <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              to={FRONTEND_ROUTES.SHOP}
              className={`inline-flex h-11 items-center gap-2 rounded-btn px-6 text-[14px] font-semibold ${PINK_BUTTON} ${FOCUS_RING}`}
            >
              {shopButton} <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              to={isLoggedIn ? FRONTEND_ROUTES.HOME : FRONTEND_ROUTES.LANDING}
              className={`inline-flex h-11 items-center rounded-btn border border-line bg-white px-5 text-[14px] font-semibold text-ink hover:border-brand-200 hover:bg-cream transition-colors ${FOCUS_RING}`}
            >
              {homeButton}
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default NotFoundPage;
