import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useUserSignUp } from "../../hooks/Auth/AuthHooks";
import { Loader2 } from "lucide-react";
import OtpModal from "../Modal/OtpModal";
import { PASSWORD_HINT, passwordRule } from "../../utils/passwordRule";
import AuthField from "./AuthField";
import AuthError from "./AuthError";
import PasswordInput from "./PasswordInput";
import { AUTH_SUBMIT, authInput } from "./authStyles";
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
        password: passwordRule,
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

    const { mutate, isPending, error } = useUserSignUp();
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
        <>
            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
                <div className="empty:hidden sm:col-span-2">
                    <AuthError error={error} fallback="We couldn’t create your account. Please try again." />
                </div>

                <AuthField id="signup-fullName" label="Full name" error={errors.fullName}>
                    <input id="signup-fullName" type="text" placeholder="Priya Sharma" autoComplete="name" className={authInput(errors.fullName)} {...register("fullName")} />
                </AuthField>

                <AuthField id="signup-phone" label="Phone" error={errors.phone}>
                    <input id="signup-phone" type="tel" placeholder="+91 98765 43210" autoComplete="tel" className={authInput(errors.phone)} {...register("phone")} />
                </AuthField>

                <AuthField id="signup-email" label="Email" error={errors.email} className="sm:col-span-2">
                    <input id="signup-email" type="email" placeholder="you@email.com" autoComplete="email" className={authInput(errors.email)} {...register("email")} />
                </AuthField>

                <AuthField id="signup-password" label="Password" error={errors.password}>
                    <PasswordInput id="signup-password" autoComplete="new-password" error={errors.password} {...register("password")} />
                </AuthField>

                <AuthField id="signup-confirmPassword" label="Password again" error={errors.confirmPassword}>
                    <PasswordInput id="signup-confirmPassword" autoComplete="new-password" error={errors.confirmPassword} {...register("confirmPassword")} />
                </AuthField>
                <p className="-mt-2 text-pretty text-[0.8125rem] leading-snug text-ink-soft sm:col-span-2">{PASSWORD_HINT}</p>

                <AuthField
                    id="signup-referralCode"
                    label="Referral code"
                    note="(optional)"
                    hint={savedReferral?.referrerFirstName && `Invited by ${savedReferral.referrerFirstName}`}
                    error={errors.referralCode}
                    className="sm:col-span-2"
                >
                    <input
                        id="signup-referralCode"
                        type="text"
                        placeholder="From a friend? Add it here"
                        autoCapitalize="characters"
                        autoComplete="off"
                        className={`${authInput(errors.referralCode)} uppercase placeholder:normal-case`}
                        {...register("referralCode")}
                    />
                </AuthField>

                <div className="mt-1 space-y-4 sm:col-span-2">
                    <button type="submit" disabled={isPending} className={AUTH_SUBMIT}>
                        {isPending && <Loader2 aria-hidden="true" className="h-5 w-5 animate-spin" />}
                        Create account
                    </button>

                    {/* Divider + Google button (hidden when VITE_GOOGLE_CLIENT_ID is missing) */}
                    <GoogleLoginButton />
                </div>
            </form>

            {/* OTP Modal */}
            <OtpModal
                isOpen={isOtpModalOpen}
                onClose={() => setIsOtpModalOpen(false)}
                email={registeredEmail}
            />
        </>
    );
};

export default SignupForm;
