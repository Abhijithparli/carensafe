// Section heading: "04 —— WHY CARE N SAFE" line, big title whose last words (`accent`) run in the brand gradient, lead.
// `tone="dark"` on plum sections; `stacked` puts the accent on a line of its own.
const TONES = {
  light: { number: "text-brand-500", rule: "bg-iris-200", eyebrow: "text-ink-soft", title: "text-ink", accent: "text-gradient", lead: "text-ink-soft" },
  dark: { number: "text-blush/70", rule: "bg-cream/25", eyebrow: "text-blush/80", title: "text-cream", accent: "text-gradient-light", lead: "text-cream/75" },
};

const SectionHead = ({ number, eyebrow, title, accent, lead, stacked = false, tone = "light", align = "left", id, className = "max-w-3xl", titleClass = "display-lg" }) => {
  const colors = TONES[tone];
  const centered = align === "center";
  return (
    <div className={`${className} ${centered ? "mx-auto text-center" : ""}`}>
      {(number || eyebrow) && (
        <p className={`mb-5 flex items-center gap-3 ${centered ? "justify-center" : ""}`}>
          {number && <span className={`font-display text-sm tabular-nums ${colors.number}`}>{number}</span>}
          <span aria-hidden="true" className={`h-px w-8 shrink-0 ${colors.rule}`} />
          {eyebrow && <span className={`eyebrow ${colors.eyebrow}`}>{eyebrow}</span>}
        </p>
      )}
      <h2 id={id} className={`${titleClass} ${colors.title}`}>
        {title}
        {accent && (
          <>
            {" "}
            <span className={`pb-1 ${colors.accent} ${stacked ? "block" : ""}`}>{accent}</span>
          </>
        )}
      </h2>
      {lead && <p className={`mt-5 max-w-[62ch] text-lg leading-relaxed ${centered ? "mx-auto" : ""} ${colors.lead}`}>{lead}</p>}
    </div>
  );
};

export default SectionHead;
