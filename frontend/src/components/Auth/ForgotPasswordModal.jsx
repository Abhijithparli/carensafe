import { useEffect, useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import Modal from "../common/Modal";
import AuthError from "./AuthError";
import AuthField from "./AuthField";
import OtpInput from "./OtpInput";
import PasswordInput from "./PasswordInput";
import { AUTH_LINK, AUTH_SUBMIT, authInput } from "./authStyles";
import { useForgotPassword, useResetPassword, useVerifyResetOtp } from "../../hooks/Auth/AuthHooks";
import { PASSWORD_HINT, passwordRule } from "../../utils/passwordRule";

// Same as the API: a new code every 30 seconds, codes are 6 digits
const RESEND_SECONDS = 30;
const OTP_LENGTH = 6;

const emailSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
});

const passwordSchema = z
  .object({
    password: passwordRule,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const TITLES = {
  email: { title: "Forgot your password?", description: "We’ll email you a code. If you use Google to sign in, this adds a password." },
  otp: { title: "Check your email" },
  password: { title: "Choose a new password", description: "Pick one you don’t use anywhere else." },
};

// email → code → new password. Mounted fresh each time the modal opens.
const ForgotPasswordFlow = ({ initialEmail, step, onStepChange, onDone }) => {
  const id = useId();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(0);

  const requestCode = useForgotPassword();
  const verifyCode = useVerifyResetOtp();
  const savePassword = useResetPassword();

  const emailForm = useForm({ resolver: zodResolver(emailSchema), mode: "onTouched", defaultValues: { email: initialEmail || "" } });
  const passwordForm = useForm({ resolver: zodResolver(passwordSchema), mode: "onTouched", defaultValues: { password: "", confirmPassword: "" } });

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const sendCode = (address) =>
    requestCode.mutate(address, {
      onSuccess: () => {
        setEmail(address);
        setOtp("");
        setOtpError("");
        setSecondsLeft(RESEND_SECONDS);
        verifyCode.reset();
        onStepChange("otp");
      },
    });

  const handleVerify = (e) => {
    e.preventDefault();
    if (otp.length !== OTP_LENGTH) {
      setOtpError("Enter the 6-digit code");
      return;
    }
    setOtpError("");
    verifyCode.mutate(
      { email, otp },
      {
        onSuccess: (response) => {
          setResetToken(response.data.resetToken);
          onStepChange("password");
        },
        onError: () => setOtp(""),
      }
    );
  };

  const handleSave = ({ password }) =>
    savePassword.mutate(
      { resetToken, password },
      {
        onSuccess: (response) => {
          toast.success("Password updated. Log in with your new password.", { id: "password-reset" });
          onDone(response.data.email);
        },
      }
    );

  if (step === "email") {
    return (
      <form onSubmit={emailForm.handleSubmit(({ email: address }) => sendCode(address.toLowerCase()))} noValidate className="flex flex-col gap-4">
        <AuthError error={requestCode.error} fallback="Couldn't send the code. Please try again." />
        <AuthField id={`${id}-email`} label="Email" error={emailForm.formState.errors.email}>
          <input
            id={`${id}-email`}
            type="email"
            autoComplete="email"
            placeholder="you@email.com"
            className={authInput(emailForm.formState.errors.email)}
            {...emailForm.register("email")}
          />
        </AuthField>
        <button type="submit" disabled={requestCode.isPending} className={AUTH_SUBMIT}>
          {requestCode.isPending && <Loader2 size={18} aria-hidden="true" className="animate-spin" />}
          Send the code
        </button>
      </form>
    );
  }

  if (step === "otp") {
    return (
      <form onSubmit={handleVerify} noValidate className="flex flex-col gap-5">
        <p className="text-pretty text-[0.9375rem] leading-relaxed text-ink-soft">
          If <span className="wrap-break-word font-semibold text-ink">{email}</span> has an account, a 6-digit code is on its way. It works for 5 minutes.
        </p>
        <AuthError error={verifyCode.error || requestCode.error} fallback="Couldn't verify the code. Please try again." />
        <div className="flex flex-col items-center gap-1.5">
          <OtpInput value={otp} onChange={setOtp} disabled={verifyCode.isPending} hasError={Boolean(otpError)} />
          {otpError && <p className="text-[0.8125rem] font-semibold text-rose-600">{otpError}</p>}
        </div>
        <button type="submit" disabled={verifyCode.isPending || otp.length !== OTP_LENGTH} className={AUTH_SUBMIT}>
          {verifyCode.isPending && <Loader2 size={18} aria-hidden="true" className="animate-spin" />}
          Confirm code
        </button>
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-soft">
          <button type="button" onClick={() => onStepChange("email")} className={AUTH_LINK}>
            Change email
          </button>
          {secondsLeft > 0 ? (
            <span aria-live="polite">Resend code in 0:{String(secondsLeft).padStart(2, "0")}</span>
          ) : (
            <button type="button" onClick={() => sendCode(email)} disabled={requestCode.isPending} className={AUTH_LINK}>
              {requestCode.isPending ? "Sending…" : "Resend code"}
            </button>
          )}
        </div>
      </form>
    );
  }

  const { errors } = passwordForm.formState;
  return (
    <form onSubmit={passwordForm.handleSubmit(handleSave)} noValidate className="flex flex-col gap-4">
      <AuthError error={savePassword.error} fallback="Couldn't save your password. Please try again." />
      <AuthField id={`${id}-password`} label="New password" hint={PASSWORD_HINT} error={errors.password}>
        <PasswordInput id={`${id}-password`} autoComplete="new-password" error={errors.password} {...passwordForm.register("password")} />
      </AuthField>
      <AuthField id={`${id}-confirm`} label="New password again" error={errors.confirmPassword}>
        <PasswordInput id={`${id}-confirm`} autoComplete="new-password" error={errors.confirmPassword} {...passwordForm.register("confirmPassword")} />
      </AuthField>
      {savePassword.isError && (
        <button type="button" onClick={() => onStepChange("email")} className={`${AUTH_LINK} self-start`}>
          Start again
        </button>
      )}
      <button type="submit" disabled={savePassword.isPending} className={AUTH_SUBMIT}>
        {savePassword.isPending && <Loader2 size={18} aria-hidden="true" className="animate-spin" />}
        Save password
      </button>
    </form>
  );
};

/**
 * Forgot password (also how Google sign-in users create a password). `initialEmail` prefills step 1;
 * `onDone(email)` runs after the password is saved (the login form fills the email in).
 */
const ForgotPasswordModal = ({ open, initialEmail, onClose, onDone }) => {
  const [step, setStep] = useState("email");

  // Every opening starts at step 1 (state adjusted during render, so the closing animation keeps its step)
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setStep("email");
  }

  const { title, description } = TITLES[step];

  return (
    <Modal open={open} title={title} description={description} onClose={onClose}>
      <ForgotPasswordFlow
        initialEmail={initialEmail}
        step={step}
        onStepChange={setStep}
        onDone={(email) => {
          onDone(email);
          onClose();
        }}
      />
    </Modal>
  );
};

export default ForgotPasswordModal;
