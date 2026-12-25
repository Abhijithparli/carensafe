import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FOCUS_RING } from "../../constants/customerTheme";

/**
 * Filter bar with one gradient pill that slides to the chosen tab. tabs: [{ key, label, count? }].
 * Scrolls sideways when the tabs don't fit, and brings the chosen one to the middle.
 */
const PillTabs = ({ label, tabs, activeKey, onSelect, className = "" }) => {
  const listRef = useRef(null);
  const [pill, setPill] = useState(null);
  const signature = tabs.map(({ key, label: text, count }) => `${key}${text}${count ?? ""}`).join("|");

  // Measured, so it follows label widths, font loading and resizes
  useLayoutEffect(() => {
    const list = listRef.current;
    const measure = () => {
      const active = list.querySelector('[aria-pressed="true"]');
      setPill(active ? { width: active.offsetWidth, x: active.offsetLeft } : null);
    };
    measure();
    const observer = new ResizeObserver(measure);
    [...list.querySelectorAll("button")].forEach((button) => observer.observe(button));
    return () => observer.disconnect();
  }, [activeKey, signature]);

  // Only the bar scrolls (scrollIntoView could move the page as well)
  useEffect(() => {
    const active = listRef.current.querySelector('[aria-pressed="true"]');
    if (!active) return;
    const bar = listRef.current.parentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bar.scrollTo({ left: active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2, behavior: reduceMotion ? "instant" : "smooth" });
  }, [activeKey, signature]);

  return (
    <div className={`max-w-full overflow-x-auto overscroll-x-contain rounded-full bg-lavender p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}>
      <div ref={listRef} role="group" aria-label={label} className="relative flex w-max gap-1">
        {pill && (
          <span
            aria-hidden="true"
            style={{ width: pill.width, transform: `translateX(${pill.x}px)` }}
            className="absolute inset-y-0 left-0 rounded-full bg-brand-gradient transition-[transform,width] duration-500 ease-glide motion-reduce:transition-none"
          />
        )}
        {tabs.map(({ key, label: text, count }) => {
          const isActive = key === activeKey;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-pressed={isActive}
              className={`relative h-11 shrink-0 whitespace-nowrap rounded-full px-5 text-sm font-semibold transition-colors duration-300 ${FOCUS_RING} focus-visible:ring-offset-0 ${
                isActive ? "text-white" : "text-ink-soft hover:text-ink"
              }`}
            >
              {text}
              {count > 0 && <span className={`ml-1.5 text-xs ${isActive ? "text-white/85" : "text-ink-faint"}`}>{count}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default PillTabs;
