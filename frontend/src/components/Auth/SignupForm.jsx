import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUserSignUp } from "../../hooks/Auth/AuthHooks";
import { Link, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import OtpModal from "../Modal/OtpModal";
import { getErrorMessage } from "../../utils/errorMessage";
import { FRONTEND_ROUTES } from "../../constants/frontendRoutes";
import AuthField from "./AuthField";
import { BTN_GRADIENT, BTN_LG, CARD_SURFACE, INPUT_BASE } from "../../constants/customerTheme";
import GoogleLoginButton from "./GoogleLoginButton";
import { REFERRAL_CODE_PATTERN, clearReferral, getReferral, normalizeReferralCode } from "../../utils/referral";

// ── Zod schema ──────────────────────────────────────────────
const signupSchema = z
    .object({
        fullName: z
            .string()
            .min(2, "Full name must be at least 2 characters")
            .max(60, "Full name is too long")
            .regex(/^[a-zA-Z\s]+$/, "Name can only contain letters and spaces"),
        email: z
            .string()
            .min(1, "Email is required")
            .email("Enter a valid email address"),
        phone: z
            .string()
            .min(10, "Phone must be at least 10 digits")
            .max(15, "Phone number is too long")
            .regex(/^[0-9+\-\s()]+$/, "Enter a valid phone number"),
        password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .regex(/[A-Z]/, "Must contain at least one uppercase letter")
            .regex(/[0-9]/, "Must contain at least one number"),
        confirmPassword: z.string().min(1, "Please confirm your password"),
        // Optional affiliate code: 4–20 letters / digits (spaces and dashes ignored)
        referralCode: z
            .string()
            .trim()
            .refine((value) => value === "" || REFERRAL_CODE_PATTERN.test(normalizeReferralCode(value)), "Enter the code you were given"),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

const inputClass = (error) => `${INPUT_BASE} h-12 ${error ? "border-rose-400" : "border-line"}`;

// ── Component ─────────────────────────────────────────────────
const SignupForm = () => {
    // The referral link this visitor came through (/r/:code), if any
    const [savedReferral] = useState(getReferral);
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(signupSchema),
        mode: "onTouched",
        defaultValues: { referralCode: savedReferral?.code || "" },
    });

    const { mutate, isPending, isError, error, isSuccess } = useUserSignUp();
    // Router state from the login gate ({ from }): kept on the Login link and through OTP → Login
    const location = useLocation();
    const [isOtpModalOpen, setIsOtpModalOpen] = useState(false);
    const [registeredEmail, setRegisteredEmail] = useState("");

    const onSubmit = (data) => {
        const [firstName, ...rest] = data.fullName.trim().split(" ");
        mutate({
            firstName,
            lastName: rest.join(" ") || "",
            email: data.email,
            phone: data.phone,
            password: data.password,
            ...(data.referralCode && { referralCode: normalizeReferralCode(data.referralCode) }),
        }, {
            onSuccess: () => {
                // The server keeps the code with the pending signup from here on
                clearReferral();
                setRegisteredEmail(data.email);
                setIsOtpModalOpen(true);
            }
        });
    };

    return (
        <div className={`${CARD_SURFACE} p-6`}>
            <h2 className="font-display text-lg text-ink">New customer</h2>
            <p className="mb-5 text-sm text-ink-soft">Create your Care N Safe account.</p>

            {/* API banners */}
            {isError && (
                <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
                    {getErrorMessage(error, "Registration failed. Please try again.")}
                </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>

                <AuthField id="signup-fullName" label="Full Name" error={errors.fullName}>
                    <input id="signup-fullName" type="text" placeholder="Priya Sharma" className={inputClass(errors.fullName)} {...register("fullName")} />
                </AuthField>

                <AuthField id="signup-email" label="Email Address" error={errors.email}>
                    <input id="signup-email" type="email" placeholder="priya@email.com" className={inputClass(errors.email)} {...register("email")} />
                </AuthField>

                <AuthField id="signup-phone" label="Phone Number" error={errors.phone}>
                    <input id="signup-phone" type="tel" placeholder="+91 98765 43210" className={inputClass(errors.phone)} {...register("phone")} />
                </AuthField>

                <AuthField id="signup-password" label="Password" error={errors.password}>
                    <input id="signup-password" type="password" placeholder="Min 8 chars, 1 uppercase, 1 number" className={inputClass(errors.password)} {...register("password")} />
                </AuthField>

                <AuthField id="signup-confirmPassword" label="Confirm Password" error={errors.confirmPassword}>
                    <input id="signup-confirmPassword" type="password" placeholder="Re-enter your password" className={inputClass(errors.confirmPassword)} {...register("confirmPassword")} />
                </AuthField>

                <AuthField id="signup-referralCode" label="Referral Code (optional)" error={errors.referralCode}>
                    <input id="signup-referralCode"
                        type="text"
                        placeholder="e.g. 7KQ2M9XA or PRIYA2026"
                        autoCapitalize="characters"
                        autoComplete="off"
                        className={`${inputClass(errors.referralCode)} uppercase`}
                        {...register("referralCode")}
                    />
                </AuthField>
                {savedReferral?.referrerFirstName && (
                    <p className="-mt-2 text-xs font-semibold text-iris-600">
                        Invited by {savedReferral.referrerFirstName}
                    </p>
                )}

            

                {/* Submit */}
                <button
                    type="submit"
                    disabled={isPending}
                    className={`${BTN_GRADIENT} ${BTN_LG} w-full`}
                >
                    {isPending ? (
                        <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />
                    ) : (
                        "Create Account"
                    )}
                </button>

                {/* OR divider + Google button (hidden when VITE_GOOGLE_CLIENT_ID is missing) */}
                <GoogleLoginButton />

                {/* Login link */}
                <p className="text-center text-sm text-ink-soft">
                    Already have an account?{" "}
                    <Link to={FRONTEND_ROUTES.LOGIN} state={location.state} className="font-semibold text-brand-600 hover:underline">
                        Login
                    </Link>
                </p>
            </form>

            {/* OTP Modal */}
            <OtpModal
                isOpen={isOtpModalOpen}
                onClose={() => setIsOtpModalOpen(false)}
                email={registeredEmail}
            />
        </div>
    );
};

export default SignupForm;
