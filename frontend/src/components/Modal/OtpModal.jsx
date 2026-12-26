import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import Modal from "../common/Modal";
import AuthError from "../Auth/AuthError";
import OtpInput from "../Auth/OtpInput";
import { AUTH_LINK, AUTH_SUBMIT } from "../Auth/authStyles";
import { useVerifyOtp, useResendOtp } from "../../hooks/Auth/AuthHooks";
import { setAccessToken } from "../../store/slices/tokenSlice";
import { setAuthUser } from "../../store/slices/authSlice";
import { postLoginPath } from "../../constants/frontendRoutes";

// Same as the API: a new code every 30 seconds, codes are 6 digits
const RESEND_SECONDS = 30;
const OTP_LENGTH = 6;

// Mounted fresh each time the modal opens
const VerifyEmail = ({ email, onClose }) => {
  const [otp, setOtp] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const verify = useVerifyOtp();
  const resend = useResendOtp();

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const handleVerify = (event) => {
    event.preventDefault();
    if (otp.length !== OTP_LENGTH) return;
    verify.mutate(
      { email, otp },
      {
        onSuccess: (res) => {
          onClose();
          // A right code also signs the new customer in; same target as LoginForm / PublicRoute
          dispatch(setAccessToken(res.data.accessToken));
          dispatch(setAuthUser(res.data.user));
          toast.success(`Welcome, ${res.data.user.firstName}!`);
          navigate(postLoginPath(location.state, res.data.user), { replace: true });
        },
      }
    );
  };

  const handleResend = () => {
    verify.reset();
    resend.mutate(
      { email },
      {
        onSuccess: () => {
          setOtp("");
          setSecondsLeft(RESEND_SECONDS);
        },
      }
    );
  };

  return (
    <form onSubmit={handleVerify} noValidate className="space-y-5">
      <p className="text-pretty text-[0.9375rem] leading-relaxed text-ink-soft">
        We sent a 6-digit code to <span className="wrap-break-word font-semibold text-ink">{email}</span>. It works for 5 minutes.
      </p>
      <AuthError error={verify.error || resend.error} fallback="That didn’t work. Please try again." />
      <OtpInput value={otp} onChange={setOtp} disabled={verify.isPending} hasError={verify.isError} />
      <button type="submit" disabled={otp.length !== OTP_LENGTH || verify.isPending} className={AUTH_SUBMIT}>
        {verify.isPending && <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />}
        Confirm and sign in
      </button>
      <div className="flex min-h-10 items-center justify-center gap-1.5 text-sm text-ink-soft">
        {secondsLeft > 0 ? (
          <span>
            {resend.isSuccess ? "New code sent. Another" : "Send a new code"} in 0:{String(secondsLeft).padStart(2, "0")}
          </span>
        ) : (
          <>
            Nothing arrived?
            <button type="button" onClick={handleResend} disabled={resend.isPending} className={AUTH_LINK}>
              {resend.isPending ? "Sending…" : "Send a new code"}
            </button>
          </>
        )}
      </div>
    </form>
  );
};

// Last step of signing up: the code from the email
const OtpModal = ({ isOpen, onClose, email }) => (
  <Modal open={isOpen} title="Check your email" onClose={onClose}>
    <VerifyEmail email={email} onClose={onClose} />
  </Modal>
);

export default OtpModal;
