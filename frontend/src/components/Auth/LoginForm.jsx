import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUserLogin } from "../../hooks/Auth/AuthHooks";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useDispatch } from "react-redux";
import { setAccessToken } from "../../store/slices/tokenSlice";
import { setAuthUser } from "../../store/slices/authSlice";
import { FRONTEND_ROUTES, postLoginPath } from "../../constants/frontendRoutes";
import { getErrorMessage } from "../../utils/errorMessage";
import AuthField from "./AuthField";
import { BTN_GRADIENT, BTN_LG, CARD_SURFACE, FOCUS_RING, INPUT_BASE } from "../../constants/customerTheme";
import GoogleLoginButton from "./GoogleLoginButton";
import ForgotPasswordModal from "./ForgotPasswordModal";

// ── Zod schema ──────────────────────────────────────────────
const loginSchema = z.object({
    email: z.string().min(1, "Email is required").email("Enter a valid email address"),
    password: z.string().min(1, "Password is required"),
});

const inputClass = (error) => `${INPUT_BASE} h-12 ${error ? "border-rose-400" : "border-line"}`;

// ── Component ─────────────────────────────────────────────────
const LoginForm = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [isForgotOpen, setIsForgotOpen] = useState(false);

    const {
        register,
        handleSubmit,
        getValues,
        setValue,
        formState: { errors },
    } = useForm({ resolver: zodResolver(loginSchema), mode: "onTouched" });

    const { mutate, isPending, isError, error } = useUserLogin();
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();

    const onSubmit = (data) => {
        mutate(data, {
            onSuccess: (res) => {
                dispatch(setAccessToken(res.data.accessToken));
                dispatch(setAuthUser(res.data.user));
                // Same target PublicRoute redirects to once the token is set
                navigate(postLoginPath(location.state, res.data.user), { replace: true });
            }
        });
    };

    return (
        <div className={`${CARD_SURFACE} p-6`}>
            <h2 className="font-display text-lg text-ink">Existing user</h2>
            <p className="mb-5 text-sm text-ink-soft">Sign in to your Care N Safe account.</p>

            {/* API banners */}
            {isError && (
                <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
                    {getErrorMessage(error, "Login failed. Please try again.")}
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>

                <AuthField id="login-email" label="Email Address" error={errors.email}>
                    <input id="login-email" type="email" placeholder="you@email.com" autoComplete="email" className={inputClass(errors.email)} {...register("email")} />
                </AuthField>

                <AuthField id="login-password" label="Password" error={errors.password}>
                    <div className="relative">
                        <input
                            id="login-password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            className={`${inputClass(errors.password)} pr-12`}
                            {...register("password")}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className={`absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-ink-faint hover:text-ink-soft ${FOCUS_RING}`}
                        >
                            {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                        </button>
                    </div>
                </AuthField>

                <div className="-my-2 flex justify-end">
                    <button
                        type="button"
                        onClick={() => setIsForgotOpen(true)}
                        className="inline-flex min-h-10 items-center -mr-2 rounded-btn px-2 text-sm font-semibold text-ink-soft hover:text-brand-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30"
                    >
                        Forgot Password?
                    </button>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isPending}
                    className={`${BTN_GRADIENT} ${BTN_LG} w-full`}
                >
                    {isPending ? (
                        <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />
                    ) : (
                        "Sign In"
                    )}
                </button>

                {/* OR divider + Google button (hidden when VITE_GOOGLE_CLIENT_ID is missing) */}
                <GoogleLoginButton />

                {/* Signup link */}
                <p className="text-center text-sm text-ink-soft">
                    Don't have an account?{" "}
                    {/* Pass the return path along, so signing up still brings the user back to where they were */}
                    <Link to={FRONTEND_ROUTES.SIGNUP} state={location.state} className="font-semibold text-brand-600 hover:underline">
                        Sign up
                    </Link>
                </p>
            </form>

            {/* Forgot password (Google sign-in users create a password here); afterwards their email is filled in */}
            <ForgotPasswordModal
                open={isForgotOpen}
                initialEmail={isForgotOpen ? getValues("email") : ""}
                onClose={() => setIsForgotOpen(false)}
                onDone={(email) => {
                    setValue("email", email, { shouldValidate: true });
                    setValue("password", "");
                }}
            />
        </div>
    );
};

export default LoginForm;
