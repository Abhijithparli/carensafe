import { AlertCircle } from "lucide-react";
import { FIELD_LABEL } from "../../constants/customerTheme";

// Label + input + error of the login and signup forms; `id` belongs to the input inside
const AuthField = ({ id, label, error, children }) => (
  <div>
    <label htmlFor={id} className={FIELD_LABEL}>
      {label}
    </label>
    {children}
    {error && (
      <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-rose-600">
        <AlertCircle aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        {error.message}
      </p>
    )}
  </div>
);

export default AuthField;
