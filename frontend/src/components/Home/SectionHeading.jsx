// Heading of a product rail: small caps line, title, optional description
const SectionHeading = ({ id, eyebrow, title, description }) => (
  <div className="mb-8 max-w-xl">
    <p className="eyebrow text-ink-soft">{eyebrow}</p>
    <h2 id={id} className="display-md mt-3 text-ink">
      {title}
    </h2>
    {description && <p className="mt-2 text-[0.9375rem] text-ink-soft">{description}</p>}
  </div>
);

export default SectionHeading;
