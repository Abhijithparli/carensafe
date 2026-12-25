// Heading of a product rail: small caps line, title, optional description
const SectionHeading = ({ id, title, description }) => (
  <div className="mb-8 max-w-xl">
    <h2 id={id} className="display-md mt-3 text-ink">
      {title}
    </h2>
    {description && <p className="mt-2 text-[0.9375rem] text-ink-soft">{description}</p>}
  </div>
);

export default SectionHeading;
