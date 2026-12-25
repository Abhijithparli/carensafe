import { useId, useState } from "react";
import { CalendarHeart, ChevronDown, Droplets, Sparkles, Sun } from "lucide-react";
import { CYCLE_MAX, CYCLE_MIN, predictCycle, todayInput } from "../../utils/cycle";
import { BTN_GRADIENT, BTN_LG, CARD_SURFACE, FIELD_LABEL, INPUT_BASE } from "../../constants/customerTheme";

const CYCLE_LENGTHS = Array.from({ length: CYCLE_MAX - CYCLE_MIN + 1 }, (_, i) => CYCLE_MIN + i);
const formatDay = (date) => date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long" });

const Results = ({ result }) => {
  const rows = [
    { icon: Droplets, label: "Next period", value: formatDay(result.nextPeriod) },
    { icon: Sun, label: "Fertile window", value: `${formatDay(result.fertileStart)} – ${formatDay(result.fertileEnd)}` },
    { icon: Sparkles, label: "Ovulation day", value: formatDay(result.ovulation) },
  ];
  return (
    <dl className="grid h-full content-center gap-4 rounded-card border border-line bg-white p-6 shadow-card sm:p-8">
      {rows.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-center gap-4 rounded-2xl bg-cream p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <Icon aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</dt>
            <dd className="mt-0.5 font-display text-lg text-ink">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
};

// Period & ovulation calculator. Runs in the browser only: nothing is saved or sent.
const CycleCalculator = () => {
  const dateId = useId();
  const lengthId = useId();
  const [lastPeriod, setLastPeriod] = useState("");
  const [cycleLength, setCycleLength] = useState(28);
  const [result, setResult] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setResult(predictCycle(lastPeriod, cycleLength));
  };

  return (
    <div id="calculator" className="scroll-mt-28 rounded-panel border border-line bg-cream p-6 sm:p-10">
      <div className="mb-8 max-w-xl">
        <p className="eyebrow text-ink-soft">Cycle tracker</p>
        <h3 className="mt-2 font-display text-3xl text-ink">Period &amp; ovulation calculator</h3>
        <p className="mt-2 text-sm text-ink-soft">
          Two details are all it takes to see your next period, fertile window and ovulation day. Estimates only - never a substitute
          for medical advice.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className={`${CARD_SURFACE} space-y-5 p-6 sm:p-8`}>
          <div>
            <label htmlFor={dateId} className={FIELD_LABEL}>
              Last period started
            </label>
            <input
              id={dateId}
              type="date"
              required
              max={todayInput()}
              value={lastPeriod}
              onChange={(e) => setLastPeriod(e.target.value)}
              className={`${INPUT_BASE} h-12 border-line`}
            />
          </div>
          <div>
            <label htmlFor={lengthId} className={FIELD_LABEL}>
              Average cycle length
            </label>
            <div className="relative">
              <select
                id={lengthId}
                value={cycleLength}
                onChange={(e) => setCycleLength(Number(e.target.value))}
                className={`${INPUT_BASE} h-12 appearance-none border-line pr-10`}
              >
                {CYCLE_LENGTHS.map((days) => (
                  <option key={days} value={days}>
                    {days} Days
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            </div>
          </div>
          <button type="submit" className={`${BTN_GRADIENT} ${BTN_LG} w-full`}>
            Calculate My Cycle
          </button>
          <p className="text-center text-xs text-ink-soft">
            Worked out on your device - we don’t save or see these dates. For general guidance only, not medical advice or
            contraception.
          </p>
        </form>
        <div aria-live="polite">
          {result ? (
            <Results result={result} />
          ) : (
            <div className="grid h-full min-h-[280px] place-items-center rounded-card border border-dashed border-line bg-cream p-8 text-center">
              <div>
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-gradient-soft text-brand-500">
                  <CalendarHeart aria-hidden="true" className="h-8 w-8" />
                </span>
                <p className="mt-4 font-semibold text-ink">Your results appear here</p>
                <p className="mt-1 text-sm text-ink-soft">Fill in the form to see your next period, fertile window and ovulation day.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CycleCalculator;
