import { getErrorMessage } from "../../utils/errorMessage";

// What the server answered, above the form
const AuthError = ({ error, fallback }) =>
  error ? (
    <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold leading-snug text-rose-700">
      {getErrorMessage(error, fallback)}
    </p>
  ) : null;

export default AuthError;
