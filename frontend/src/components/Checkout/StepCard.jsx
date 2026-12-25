// Numbered white card for a checkout step
const StepCard = ({ number, title, headingId, action, children }) => (
  <section aria-labelledby={headingId} className="rounded-card border border-line bg-white p-4 shadow-card sm:p-6">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 id={headingId} className="flex items-center gap-2.5 text-[17px] font-display font-medium text-ink">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 text-[13px] font-bold text-brand-600">{number}</span>
        {title}
      </h2>
      {action}
    </div>
    {children}
  </section>
);

export default StepCard;
