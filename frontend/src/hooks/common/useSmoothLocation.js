import { startTransition, useLayoutEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { clearPhotoMorph } from "../../utils/photoMorph";

// The browser freezes the screen while the next page renders: a page that needs longer just appears when it's ready
const MAX_WAIT_MS = 400;

const canAnimate = () =>
  typeof document.startViewTransition === "function" &&
  document.visibilityState === "visible" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The location to render (`<Routes location={…}>`): follows the URL, and wraps page changes in a view transition
 * (styles in index.css). Query and hash changes on the same page apply at once, without one.
 */
export const useSmoothLocation = () => {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const finishRef = useRef(null);
  const currentRef = useRef(null);

  // Same page, new query or hash (state adjusted during render, no effect needed)
  if (location !== shown && location.pathname === shown.pathname) setShown(location);

  useLayoutEffect(() => {
    if (location === shown) {
      finishRef.current?.();
      return;
    }
    const showNext = () => startTransition(() => setShown(location));
    if (!canAnimate()) {
      showNext();
      return;
    }

    const root = document.documentElement;
    root.dataset.pageChange = "";
    let transition;
    try {
      transition = document.startViewTransition(
        () =>
          new Promise((resolve) => {
            const timer = setTimeout(() => finishRef.current?.(), MAX_WAIT_MS);
            finishRef.current = () => {
              clearTimeout(timer);
              finishRef.current = null;
              clearPhotoMorph();
              resolve();
            };
            showNext();
          })
      );
    } catch {
      delete root.dataset.pageChange;
      showNext();
      return;
    }
    // Skipped (e.g. replaced by the next navigation): the page still changes, only without the animation
    transition.ready.catch(() => {});
    currentRef.current = transition;
    transition.finished
      .catch(() => {})
      .then(() => {
        if (currentRef.current === transition) delete root.dataset.pageChange;
      });
  }, [location, shown]);

  return shown;
};
