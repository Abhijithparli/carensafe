import { useState } from "react";
import { FOCUS_RING } from "../../constants/customerTheme";

const PLACES = ["left-[50%] top-[13%]", "left-[50%] top-[38%]", "left-[42%] top-[64%]", "left-[19%] top-[41%]", "left-[81%] top-[41%]", "left-[58%] top-[84%]"];

// Picture of the pad with numbered points; a point shows what that part does
const PadHotspots = ({ image, imageDescription, spots }) => {
  const [chosen, setChosen] = useState(null);
  const shown = spots.slice(0, PLACES.length);
  const active = shown[chosen];
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-12 -inset-y-8 rounded-[999px] bg-[radial-gradient(52%_46%_at_62%_28%,rgba(251,217,234,0.85),transparent_72%),radial-gradient(48%_44%_at_28%_78%,rgba(231,222,247,0.8),transparent_72%)]"
      />
      <div className="relative mx-auto aspect-[3/4] w-full max-w-[420px] overflow-hidden rounded-card bg-[radial-gradient(120%_90%_at_30%_15%,#fdeef5_0%,#f8dbe9_45%,#e7def7_100%)]">
        <img src={image} alt={imageDescription} loading="lazy" className="h-full w-full object-contain p-8 drop-shadow-[0_24px_30px_rgba(42,22,87,0.22)]" />
        {shown.map(({ title }, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setChosen(chosen === index ? null : index)}
            aria-pressed={chosen === index}
            aria-label={`${index + 1}: ${title}`}
            className={`group absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${PLACES[index]} ${FOCUS_RING}`}
          >
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold leading-none text-white shadow-lg ring-2 ring-white/80 transition-transform group-hover:scale-125 ${
                chosen === index ? "scale-125 bg-plum-800" : "bg-brand-500"
              }`}
            >
              {index + 1}
            </span>
          </button>
        ))}
        <div aria-live="polite">
          {active && (
            <div className="glass-solid absolute inset-x-4 bottom-4 rounded-2xl px-4 py-3">
              <p className="text-sm font-bold text-ink">{active.title}</p>
              <p className="mt-0.5 text-[0.8125rem] leading-snug text-ink-soft">{active.text}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PadHotspots;
