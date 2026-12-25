import { useId } from "react";

// White card used by every profile tab; optional heading, description and an action on the right
const Panel = ({ title, description, action, className = "", children }) => {
  const headingId = useId();

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={`rounded-card border border-line bg-white p-5 shadow-card sm:p-6 ${className}`}
    >
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {title && (
              <h2 id={headingId} className="font-display text-xl text-ink">
                {title}
              </h2>
            )}
            {description && <p className="mt-0.5 text-[13px] text-ink-soft">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
};

export default Panel;
