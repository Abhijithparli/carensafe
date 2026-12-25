import { useContent } from "../../hooks/common/useContent";
import { HOME } from "../../content/home";

// Strip of short facts that slides by; pauses under the mouse, stands still for reduced motion
const TickerSection = () => {
  const { visible, items } = useContent(HOME, "ticker");
  if (!visible || items.length === 0) return null;
  const list = (isCopy) => (
    <ul aria-hidden={isCopy || undefined} className={`flex min-w-[50%] shrink-0 items-center justify-around ${isCopy ? "motion-reduce:hidden" : "motion-reduce:flex-wrap motion-reduce:justify-center"}`}>
      {items.map((item, index) => (
        <li key={index} className="flex items-center gap-8 whitespace-nowrap py-1 pr-8 font-display text-2xl tracking-tight sm:gap-12 sm:pr-12 sm:text-4xl">
          {item}
          <span aria-hidden="true" className="h-3 w-7 rounded-full bg-brand-gradient sm:h-4 sm:w-10" />
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="In short" className="overflow-hidden bg-plum-800 py-5 text-white sm:py-7">
      <div className="flex w-max min-w-[200%] animate-marquee hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:min-w-0 motion-reduce:animate-none">
        {list(false)}
        {list(true)}
      </div>
    </section>
  );
};

export default TickerSection;
