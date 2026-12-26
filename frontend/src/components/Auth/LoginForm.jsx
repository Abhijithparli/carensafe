import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUserLogin } from "../../hooks/Auth/AuthHooks";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useDispatch } from "react-redux";
import { setAccessToken } from "../../store/slices/tokenSlice";
import { setAuthUser } from "../../store/slices/authSlice";
import { postLoginPath } from "../../constants/frontendRoutes";
import AuthField from "./AuthField";
import AuthError from "./AuthError";
import PasswordInput from "./PasswordInput";
import { AUTH_LINK, AUTH_SUBMIT, authInput } from "./authStyles";
import GoogleLoginButton from "./GoogleLoginButton";
import ForgotPasswordModal from "./ForgotPasswordModal";

// ── Zod schema ──────────────────────────────────────────────
const loginSchema = z.object({
    email: z.string().min(1, "Email is required").email("Enter a valid email address"),
    password: z.string().min(1, "Password is required"),
});

// ── Component ─────────────────────────────────────────────────
const LoginForm = () => {
    const [isForgotOpen, setIsForgotOpen] = useState(false);

    const {
        register,
        handleSubmit,
        getValues,
        setValue,
        formState: { errors },
    } = useForm({ resolver: zodResolver(loginSchema), mode: "onTouched" });

    const { mutate, isPending, error } = useUserLogin();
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
        <>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <AuthError error={error} fallback="Login failed. Please try again." />

                <AuthField id="login-email" label="Email" error={errors.email}>
                    <input id="login-email" type="email" placeholder="you@email.com" autoComplete="email" className={authInput(errors.email)} {...register("email")} />
                </AuthField>

                <div>
                    <AuthField id="login-password" label="Password" error={errors.password}>
                        <PasswordInput id="login-password" autoComplete="current-password" error={errors.password} {...register("password")} />
                    </AuthField>
                    <button type="button" onClick={() => setIsForgotOpen(true)} className={`${AUTH_LINK} mt-1`}>
                        Forgot your password?
                    </button>
                </div>

                <button type="submit" disabled={isPending} className={AUTH_SUBMIT}>
                    {isPending && <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />}
                    Log in
                </button>

                {/* Divider + Google button (hidden when VITE_GOOGLE_CLIENT_ID is missing) */}
                <GoogleLoginButton />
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
        </>
    );
};

export default LoginForm;
