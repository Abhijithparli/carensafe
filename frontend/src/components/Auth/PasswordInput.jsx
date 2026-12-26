import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { authInput } from "./authStyles";
import { FOCUS_RING } from "../../constants/customerTheme";

// Password box with a show / hide button; the rest (id, autoComplete, form registration) goes to the input
const PasswordInput = ({ error, ...input }) => {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input type={visible ? "text" : "password"} className={`${authInput(error)} pr-12`} {...input} />
      <button
        type="button"
        onClick={() => setVisible((shown) => !shown)}
        aria-label={visible ? "Hide password" : "Show password"}
        className={`absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-ink-faint hover:text-ink ${FOCUS_RING}`}
      >
        <Icon aria-hidden="true" className="h-[1.125rem] w-[1.125rem]" />
      </button>
    </div>
  );
};

export default PasswordInput;
