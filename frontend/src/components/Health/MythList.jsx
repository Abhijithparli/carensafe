import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { FOCUS_RING } from "../../constants/customerTheme";

const MYTHS = [
  {
    myth: "Periods are dirty.",
    fact: "Menstruation is a natural biological process. Menstrual blood is a normal mix of blood and uterine tissue - not waste, and not a sign of illness or uncleanliness.",
  },
  {
    myth: "You should always have exactly a 28-day cycle.",
    fact: "Twenty-eight days is an average, not a rule. Cycle length varies between individuals and changes across a lifetime - after periods first begin, with age, and approaching menopause.",
  },
  {
    myth: "Talking about periods is embarrassing.",
    fact: "Open, respectful conversations improve awareness and reduce stigma. Silence is the reason so many questions go unanswered for so long.",
  },
  {
    myth: "You should not exercise, swim or bathe on your period.",
    fact: "There is no health reason to avoid any of them. Many people find that gentle movement and warmth ease cramping rather than worsen it.",
  },
  {
    myth: "Bad period pain is just something to put up with.",
    fact: "Some cramping is common. Pain that regularly stops you doing ordinary things is not something you have to accept, and it is worth discussing with a healthcare professional.",
  },
  {
    myth: "You cannot get pregnant during your period.",
    fact: "It is less likely, but it is possible. Sperm can survive for several days, and ovulation does not always arrive when a calendar predicts.",
  },
];
const TAG = "w-[3.25rem] shrink-0 text-[0.625rem] font-bold uppercase tracking-[0.16em]";

// Myth → fact accordion, one open at a time
const MythList = () => {
  const id = useId();
  const [open, setOpen] = useState(0);

  return (
    <div className="mt-12 max-w-4xl border-t border-plum-800/10">
      {MYTHS.map(({ myth, fact }, index) => {
        const isOpen = index === open;
        return (
          <div key={myth} className="border-b border-plum-800/10">
            <h3 className="font-sans">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-expanded={isOpen}
                aria-controls={`${id}-${index}`}
                className={`flex w-full items-start gap-5 py-5 text-left ${FOCUS_RING}`}
              >
                <span className={`${TAG} mt-[3px] text-ink-faint`}>Myth</span>
                <span
                  className={`min-w-0 flex-1 text-[1.0625rem] leading-snug transition-colors duration-300 ${
                    isOpen ? "text-ink-faint line-through decoration-brand-300" : "text-ink"
                  }`}
                >
                  {myth}
                </span>
                <Plus aria-hidden="true" className={`mt-0.5 h-5 w-5 shrink-0 text-ink-faint transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} />
              </button>
            </h3>
            <div
              id={`${id}-${index}`}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-500 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <div className="flex items-start gap-5 pb-6">
                  <span className={`${TAG} mt-1 text-brand-500`}>Fact</span>
                  <p className="max-w-[58ch] border-l-2 border-brand-200 pl-4 text-[0.9375rem] leading-[1.7] text-ink-soft">{fact}</p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default MythList;
