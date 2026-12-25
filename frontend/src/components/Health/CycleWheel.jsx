import { useId, useState } from "react";
import { FOCUS_RING } from "../../constants/customerTheme";

// Colours of the four phases, in order
const COLORS = ["#e94f9b", "#c260c4", "#9a6de8", "#6c4fc0"];
const DOTS = ["bg-[#e94f9b]", "bg-[#c260c4]", "bg-[#9a6de8]", "bg-[#6c4fc0]"];
const DIVIDER = "border-plum-800/10";

// The four phases: a ring and a list that open the same text (tabs)
const CycleWheel = ({ phases, noticeLabel }) => {
  const id = useId();
  const [active, setActive] = useState(0);
  const phase = phases[active] || phases[0];

  const handleKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + phases.length) % phases.length;
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-[minmax(0,24rem)_1fr] lg:items-start lg:gap-16 xl:grid-cols-[minmax(0,27rem)_1fr]">
      {/* Mouse shortcut only: the list beside it does the same for keyboards and screen readers */}
      <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[22rem] lg:mx-0 lg:max-w-none">
        <svg viewBox="0 0 200 200" className="h-full w-full">
          <circle cx="100" cy="100" r="94" fill="none" stroke="rgba(38,22,74,0.13)" strokeWidth="0.75" strokeDasharray="1 7" strokeLinecap="round" />
          {phases.map((_, index) => (
            <circle
              key={index}
              cx="100"
              cy="100"
              r="76"
              fill="none"
              stroke={COLORS[index % COLORS.length]}
              strokeWidth={index === active ? 17 : 12}
              strokeOpacity={index === active ? 1 : 0.36}
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${100 / phases.length - 7} 100`}
              strokeDashoffset={-(index * (100 / phases.length) + 3.5)}
              transform="rotate(-90 100 100)"
              pointerEvents="stroke"
              onClick={() => setActive(index)}
              className="cursor-pointer transition-[stroke-width,stroke-opacity] duration-500"
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center px-14 text-center">
          <div>
            <p className="font-display text-[1.35rem] leading-tight text-ink sm:text-2xl">{phase.name}</p>
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-soft">{phase.short}</p>
          </div>
        </div>
      </div>

      <div>
        <div role="tablist" aria-label="Menstrual cycle phases" aria-orientation="vertical" onKeyDown={handleKeyDown} className={`border-t ${DIVIDER}`}>
          {phases.map(({ name, short }, index) => {
            const isActive = index === active;
            return (
              <button
                key={index}
                id={`${id}-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`${id}-panel`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActive(index)}
                className={`flex w-full items-baseline gap-4 border-b py-4 text-left ${DIVIDER} ${FOCUS_RING}`}
              >
                <span aria-hidden="true" className={`h-2 w-2 shrink-0 -translate-y-0.5 rounded-full ${DOTS[index % DOTS.length]} ${isActive ? "" : "opacity-40"}`} />
                <span className="min-w-0">
                  <span className={`block text-[0.9375rem] font-semibold ${isActive ? "text-ink" : "text-ink-soft"}`}>{name}</span>
                  <span className="mt-0.5 block text-[0.8125rem] leading-relaxed text-ink-soft">{short}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} className="mt-8 lg:min-h-[15rem]">
          <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-brand-600">{phase.when}</p>
          <p className="mt-3 max-w-[58ch] text-[0.9375rem] leading-[1.68] text-ink-soft">{phase.text}</p>
          <p className="mt-6 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-ink-soft">{noticeLabel}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {phase.signs.map((sign, index) => (
              <li key={index} className={`rounded-full border px-3 py-1.5 text-[0.8125rem] text-ink-soft ${DIVIDER}`}>
                {sign}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CycleWheel;
