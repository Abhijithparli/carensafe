import { Link } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { ADMIN_CARD } from "./Orders/adminOrderStyles";

// Building blocks shared by every admin page, so titles, forms and statuses look the same everywhere

/** Page title row. back: { to, label }; children: buttons / filters on the right (below on phones). */
export const PageHeader = ({ title, description, back, meta, children }) => (
  <header className="mb-6">
    {back && (
      <Link
        to={back.to}
        className="mb-3 inline-flex items-center gap-1.5 rounded text-[13px] font-semibold text-slate-500 no-underline hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <ArrowLeft size={15} aria-hidden="true" /> {back.label}
      </Link>
    )}
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <h1 className="text-[24px] font-bold leading-tight tracking-tight text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-[14px] text-slate-500">{description}</p>}
        {meta}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </div>
  </header>
);

/** A titled block of a form: what it's for on top, the fields below. */
export const FormSection = ({ step, title, description, action, children }) => (
  <section className={`${ADMIN_CARD} p-5 sm:p-6`}>
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 gap-3">
        {step && (
          <span aria-hidden="true" className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[13px] font-bold text-indigo-600">
            {step}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="text-[16px] font-bold leading-7 text-slate-900">{title}</h2>
          {description && <p className="text-[13px] leading-relaxed text-slate-500">{description}</p>}
        </div>
      </div>
      {action}
    </div>
    {children}
  </section>
);

/** Label + input + hint or error. The input goes inside, so clicking the label focuses it. */
export const Field = ({ label, required, optional, hint, error, className = "", children }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 flex items-baseline gap-1.5 text-[13px] font-semibold text-slate-700">
      {label}
      {required && <span aria-hidden="true" className="text-rose-500">*</span>}
      {optional && <span className="text-[12px] font-normal text-slate-400">Optional</span>}
    </span>
    {children}
    {error ? <FieldError>{error}</FieldError> : hint && <span className="mt-1.5 block text-[12px] text-slate-500">{hint}</span>}
  </label>
);

export const FieldError = ({ children }) => (
  <span role="alert" className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-rose-600">
    <AlertCircle size={13} aria-hidden="true" className="flex-shrink-0" /> {children}
  </span>
);

const PILL_TONES = {
  green: { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  red: { pill: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
  amber: { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  slate: { pill: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
};

export const StatusPill = ({ tone = "slate", children }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold ${PILL_TONES[tone].pill}`}>
    <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${PILL_TONES[tone].dot}`} />
    {children}
  </span>
);
