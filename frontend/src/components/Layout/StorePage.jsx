import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import Header from "./Header";
import Footer from "./Footer";
import { PAGE_BACKGROUND } from "../../constants/customerTheme";

const HASH_SETTLE_MS = 3000;

/**
 * Customer page shell: header, animated main, footer. Opens at the top; a #hash in the URL scrolls to that section
 * (also when it changes while the page is open). `children` can't be read by the hash effect before they are rendered,
 * so sections must not load lazily.
 */
const StorePage = ({ children }) => {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    const align = () => target.scrollIntoView({ behavior: "instant" });
    align();

    // Products loading above the section push it down: stay on it until things settle or the visitor scrolls
    const observer = new ResizeObserver(align);
    observer.observe(document.getElementById("main"));
    const stop = () => observer.disconnect();
    const timer = setTimeout(stop, HASH_SETTLE_MS);
    const inputs = ["wheel", "touchstart", "keydown", "pointerdown"];
    inputs.forEach((type) => window.addEventListener(type, stop, { once: true, passive: true }));
    return () => {
      stop();
      clearTimeout(timer);
      inputs.forEach((type) => window.removeEventListener(type, stop));
    };
  }, [hash, pathname]);

  return (
    <div className={`relative isolate flex min-h-screen flex-col font-sans ${PAGE_BACKGROUND}`}>
      <Header />
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <main id="main" className="flex-1 overflow-x-clip">
            {children}
          </main>
        </MotionConfig>
      </LazyMotion>
      <Footer />
    </div>
  );
};

export default StorePage;
