import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { FOCUS_RING } from "../../constants/customerTheme";

// Questions between rules, one open at a time. items: [{ title, text }]; `titleLabel` / `textLabel` are small tags (Myth / Fact)
const Accordion = ({ items, titleLabel, textLabel }) => {
  const id = useId();
  const [open, setOpen] = useState(0);

  return (
    <ul>
      {items.map(({ title, text }, index) => {
        const isOpen = index === open;
        return (
          <li key={index} className="border-t-2 border-line last:border-b-2">
            <h3 className="font-sans">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-expanded={isOpen}
                aria-controls={`${id}-${index}`}
                className={`flex w-full items-center gap-4 rounded-sm py-5 text-left ${FOCUS_RING}`}
              >
                <span className="min-w-0 flex-1">
                  {titleLabel && <span className="mb-1 block text-xs font-bold text-ink-faint">{titleLabel}</span>}
                  <span className="block text-lg font-bold leading-snug sm:text-xl text-ink">{title}</span>
                </span>
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-all duration-500 ease-glide ${
                    isOpen ? "rotate-45 bg-brand-gradient text-white" : "bg-lavender text-ink"
                  }`}
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                </span>
              </button>
            </h3>
            <div
              id={`${id}-${index}`}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-glide ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="overflow-hidden">
                <div className="pb-6">
                  {textLabel && <span className="mb-1 block text-xs font-bold text-brand-600">{textLabel}</span>}
                  <p className="max-w-[62ch] text-lg leading-relaxed text-ink-soft">{text}</p>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default Accordion;
