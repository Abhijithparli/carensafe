// Section heading: "04 —— WHY CARE N SAFE" line, big title, lead. `tone="dark"` on plum sections.
const TONES = {
  light: { number: "text-brand-500", rule: "bg-line", eyebrow: "text-ink-soft", title: "text-ink", lead: "text-ink-soft" },
  dark: { number: "text-blush/70", rule: "bg-cream/25", eyebrow: "text-blush/80", title: "text-cream", lead: "text-cream/75" },
};

const SectionHead = ({ number, eyebrow, title, lead, tone = "light", align = "left", id, className = "max-w-3xl" }) => {
  const colors = TONES[tone];
  const centered = align === "center";
  return (
    <div className={`${className} ${centered ? "mx-auto text-center" : ""}`}>
      <p className={`flex items-center gap-3 ${centered ? "justify-center" : ""}`}>
        {number && (
          <>
            <span className={`font-display text-sm tabular-nums ${colors.number}`}>{number}</span>
            <span aria-hidden="true" className={`h-px w-8 ${colors.rule}`} />
          </>
        )}
        <span className={`eyebrow ${colors.eyebrow}`}>{eyebrow}</span>
      </p>
      <h2 id={id} className={`display-lg mt-5 ${colors.title}`}>
        {title}
      </h2>
      {lead && <p className={`mt-5 text-lg leading-relaxed ${colors.lead}`}>{lead}</p>}
    </div>
  );
};

export default SectionHead;
