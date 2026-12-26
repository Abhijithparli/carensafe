import { AlertCircle } from "lucide-react";

// Label + input + error (or hint) of the account forms; `id` belongs to the input inside
const AuthField = ({ id, label, note, hint, error, className = "", children }) => (
  <div className={className}>
    <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
      {label}
      {note && <span className="font-normal text-ink-soft"> {note}</span>}
    </label>
    {children}
    {error ? (
      <p className="mt-1.5 flex items-start gap-1.5 text-[0.8125rem] font-semibold leading-snug text-rose-600">
        <AlertCircle aria-hidden="true" className="mt-px h-4 w-4 shrink-0" />
        {error.message}
      </p>
    ) : (
      hint && <p className="mt-1.5 text-pretty text-[0.8125rem] leading-snug text-ink-soft">{hint}</p>
    )}
  </div>
);

export default AuthField;
