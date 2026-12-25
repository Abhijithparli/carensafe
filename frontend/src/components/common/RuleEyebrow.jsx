// Small caps line with a short rule in front: "—— MORE THAN PROTECTION"
const RuleEyebrow = ({ children, tone = "light" }) => (
  <p className="flex items-center gap-3">
    <span aria-hidden="true" className={`h-px w-8 shrink-0 ${tone === "dark" ? "bg-cream/25" : "bg-iris-300"}`} />
    <span className={`text-xs font-bold uppercase leading-none tracking-[0.18em] ${tone === "dark" ? "text-blush/80" : "text-ink-soft"}`}>{children}</span>
  </p>
);

export default RuleEyebrow;
