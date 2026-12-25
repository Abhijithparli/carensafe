import { useId, useState } from "react";
import { FOCUS_RING } from "../../constants/customerTheme";

const PHASES = [
  {
    name: "Menstruation",
    summary: "The uterine lining is shed.",
    color: "#e94f9b",
    dot: "bg-[#e94f9b]",
    when: "Day 1 is the first day of proper bleeding",
    text: "If no pregnancy has occurred, hormone levels fall and the lining built up over the previous cycle leaves the body. Bleeding commonly lasts somewhere between two and seven days, and is often heaviest in the first day or two.",
    signs: ["Cramping, often strongest early on", "Tiredness", "Blood that darkens towards the end"],
  },
  {
    name: "Follicular phase",
    summary: "Follicles develop and estrogen rises.",
    color: "#c260c4",
    dot: "bg-[#c260c4]",
    when: "Starts with the period and runs up to ovulation",
    text: "Several follicles in the ovaries begin to develop, and usually one takes the lead. Rising estrogen rebuilds the uterine lining. This is the phase that varies most, which is why cycle lengths differ.",
    signs: ["Energy returning after bleeding ends", "Little or no discharge at first, then more"],
  },
  {
    name: "Ovulation",
    summary: "An egg is released.",
    color: "#9a6de8",
    dot: "bg-[#9a6de8]",
    when: "Usually 10 to 16 days before the next period",
    text: "A mature egg leaves the ovary and can be fertilised for roughly a day. Its timing is counted back from the next period, not forward from the last one, and it does not happen in every single cycle.",
    signs: ["Clear, stretchy discharge", "A brief ache on one side, for some people"],
  },
  {
    name: "Luteal phase",
    summary: "The body prepares for a possible pregnancy.",
    color: "#7c6bb0",
    dot: "bg-[#7c6bb0]",
    when: "From ovulation to the next period",
    text: "Progesterone rises and keeps the lining in place. If there is no pregnancy, hormone levels drop again and the next period begins. This phase is usually the steadiest in length.",
    signs: ["Tender breasts", "Bloating", "Changes in mood, appetite or sleep"],
  },
];
const DIVIDER = "border-plum-800/10";

// The four phases: a ring and a list that open the same text (tabs)
const CycleWheel = () => {
  const id = useId();
  const [active, setActive] = useState(0);
  const phase = PHASES[active];

  const handleKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + PHASES.length) % PHASES.length;
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-[minmax(0,24rem)_1fr] lg:items-start lg:gap-16 xl:grid-cols-[minmax(0,27rem)_1fr]">
      {/* Mouse shortcut only: the list beside it does the same for keyboards and screen readers */}
      <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[22rem] lg:mx-0 lg:max-w-none">
        <svg viewBox="0 0 200 200" className="h-full w-full">
          <circle cx="100" cy="100" r="94" fill="none" stroke="rgba(36,21,37,0.13)" strokeWidth="0.75" strokeDasharray="1 7" strokeLinecap="round" />
          {PHASES.map(({ name, color }, index) => (
            <circle
              key={name}
              cx="100"
              cy="100"
              r="76"
              fill="none"
              stroke={color}
              strokeWidth={index === active ? 17 : 12}
              strokeOpacity={index === active ? 1 : 0.36}
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray="18 82"
              strokeDashoffset={-(index * 25 + 3.5)}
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
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-soft">{phase.summary}</p>
          </div>
        </div>
      </div>

      <div>
        <div role="tablist" aria-label="Menstrual cycle phases" aria-orientation="vertical" onKeyDown={handleKeyDown} className={`border-t ${DIVIDER}`}>
          {PHASES.map(({ name, summary, dot }, index) => {
            const isActive = index === active;
            return (
              <button
                key={name}
                id={`${id}-tab-${index}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`${id}-panel`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActive(index)}
                className={`flex w-full items-baseline gap-4 border-b py-4 text-left ${DIVIDER} ${FOCUS_RING}`}
              >
                <span aria-hidden="true" className={`h-2 w-2 shrink-0 -translate-y-0.5 rounded-full ${dot} ${isActive ? "" : "opacity-40"}`} />
                <span className="min-w-0">
                  <span className={`block text-[0.9375rem] font-semibold ${isActive ? "text-ink" : "text-ink-soft"}`}>{name}</span>
                  <span className="mt-0.5 block text-[0.8125rem] leading-relaxed text-ink-faint">{summary}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} className="mt-8 lg:min-h-[15rem]">
          <p className="text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-brand-500">{phase.when}</p>
          <p className="mt-3 max-w-[58ch] text-[0.9375rem] leading-[1.68] text-ink-soft">{phase.text}</p>
          <p className="mt-6 text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-ink-faint">You might notice</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {phase.signs.map((sign) => (
              <li key={sign} className={`rounded-full border px-3 py-1.5 text-[0.8125rem] text-ink-soft ${DIVIDER}`}>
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
