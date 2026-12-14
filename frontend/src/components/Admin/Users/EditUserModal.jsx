import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import Modal from "../../common/Modal";
import { useSetUserPassword, useUpdateUser } from "../../../hooks/Admin/UserHooks";
import { getErrorMessage } from "../../../utils/errorMessage";
import { ADMIN_INPUT, ADMIN_LABEL, ADMIN_PRIMARY_BUTTON, ADMIN_SECONDARY_BUTTON } from "../Orders/adminOrderStyles";

// Same rules as the backend (admin.user.validation.js: profile rules + email; signup's password rule)
const detailsSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(50, "At most 50 characters"),
  lastName: z.string().trim().max(50, "At most 50 characters"),
  email: z.string().trim().email("Enter a valid email address").max(254),
  phone: z
    .string()
    .trim()
    .refine((value) => value === "" || /^[6-9]\d{9}$/.test(value), "Enter a valid 10-digit Indian mobile number"),
});

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, "At least 8 characters")
      .max(128)
      .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])/, "Needs upper and lower case letters, a number and one of !@#$%^&*"),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, { path: ["confirm"], message: "The passwords don't match" });

const TABS = [
  { key: "details", label: "Details" },
  { key: "password", label: "Set password" },
];

const Field = ({ id, label, error, hint, children }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className={ADMIN_LABEL}>
      {label}
    </label>
    {children}
    {error ? (
      <p id={`${id}-error`} className="text-[12px] font-semibold text-rose-500">
        {error}
      </p>
    ) : (
      hint && <p className="text-[12px] text-slate-400">{hint}</p>
    )}
  </div>
);

const ApiError = ({ mutation, fallback }) =>
  mutation.isError ? (
    <div role="alert" className="flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-[13px] font-semibold text-rose-600">
      <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
      {getErrorMessage(mutation.error, fallback)}
    </div>
  ) : null;

const DetailsForm = ({ user, onDone }) => {
  const formId = useId();
  const update = useUpdateUser();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(detailsSchema),
    mode: "onTouched",
    defaultValues: { firstName: user.firstName || "", lastName: user.lastName || "", email: user.email || "", phone: user.phone || "" },
  });
  const inputProps = (name) => ({
    id: `${formId}-${name}`,
    ...register(name),
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `${formId}-${name}-error` : undefined,
  });

  const onSubmit = (details) =>
    update.mutate(
      { userId: user.userId, details },
      {
        onSuccess: (response) => {
          toast.success(response.message === "Nothing changed" ? "Nothing changed" : "User details updated");
          onDone();
        },
      }
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <ApiError mutation={update} fallback="Couldn't update this user. Please try again." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id={`${formId}-firstName`} label="First name" error={errors.firstName?.message}>
          <input {...inputProps("firstName")} autoComplete="off" className={ADMIN_INPUT} />
        </Field>
        <Field id={`${formId}-lastName`} label="Last name" error={errors.lastName?.message}>
          <input {...inputProps("lastName")} autoComplete="off" className={ADMIN_INPUT} />
        </Field>
        <Field id={`${formId}-email`} label="Email (login)" error={errors.email?.message} hint="Changes the email they log in with.">
          <input {...inputProps("email")} type="email" autoComplete="off" className={ADMIN_INPUT} />
        </Field>
        <Field id={`${formId}-phone`} label="Phone" error={errors.phone?.message}>
          <input {...inputProps("phone")} inputMode="numeric" autoComplete="off" className={ADMIN_INPUT} />
        </Field>
      </div>
      <p className="text-[12px] text-slate-400">Every change is recorded in the audit log, with the old and new values.</p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onDone} className={ADMIN_SECONDARY_BUTTON}>
          Cancel
        </button>
        <button type="submit" disabled={update.isPending || !isDirty} className={ADMIN_PRIMARY_BUTTON}>
          {update.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          Save changes
        </button>
      </div>
    </form>
  );
};

const PasswordForm = ({ user, onDone }) => {
  const formId = useId();
  const setPassword = useSetUserPassword();
  const [visible, setVisible] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(passwordSchema), mode: "onTouched", defaultValues: { password: "", confirm: "" } });
  const inputProps = (name) => ({
    id: `${formId}-${name}`,
    ...register(name),
    type: visible ? "text" : "password",
    autoComplete: "new-password",
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `${formId}-${name}-error` : undefined,
  });

  const onSubmit = ({ password }) =>
    setPassword.mutate(
      { userId: user.userId, password },
      {
        onSuccess: () => {
          toast.success("Password updated. They've been logged out on all devices.");
          onDone();
        },
      }
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <ApiError mutation={setPassword} fallback="Couldn't set the password. Please try again." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id={`${formId}-password`} label="New password" error={errors.password?.message}>
          <input {...inputProps("password")} className={ADMIN_INPUT} />
        </Field>
        <Field id={`${formId}-confirm`} label="Confirm password" error={errors.confirm?.message}>
          <input {...inputProps("confirm")} className={ADMIN_INPUT} />
        </Field>
      </div>
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        className="inline-flex w-fit items-center gap-1.5 text-[12px] font-bold text-indigo-600 hover:text-indigo-800"
      >
        {visible ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
        {visible ? "Hide passwords" : "Show passwords"}
      </button>
      <p className="rounded-xl bg-amber-50 px-4 py-3 text-[12.5px] font-medium text-amber-800">
        {user.firstName || "The user"} will be logged out on every device and will need this password to log in. Share it with them
        securely. The audit log records that it was changed, never the password itself.
      </p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onDone} className={ADMIN_SECONDARY_BUTTON}>
          Cancel
        </button>
        <button type="submit" disabled={setPassword.isPending} className={ADMIN_PRIMARY_BUTTON}>
          {setPassword.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          Set password
        </button>
      </div>
    </form>
  );
};

/**
 * Admin: edit a customer / network account's details, or set a new password for it. Controlled: the caller owns
 * `open`. user: { userId, firstName, lastName, email, phone }.
 */
const EditUserModal = ({ open, user, onClose }) => {
  const [tab, setTab] = useState("details");
  const name = user ? [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email : "";
  // Next time it opens on Details again
  const close = () => {
    setTab("details");
    onClose();
  };

  return (
    <Modal open={open} title={`Edit ${name}`} description={user?.email} size="lg" onClose={close}>
      {user && (
        <div className="flex flex-col gap-5">
          <div role="tablist" aria-label="Edit user" className="flex gap-1 rounded-xl bg-slate-100 p-1">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`flex-1 rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors ${
                  tab === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {tab === "details" ? <DetailsForm key={user.userId} user={user} onDone={close} /> : <PasswordForm key={user.userId} user={user} onDone={close} />}
        </div>
      )}
    </Modal>
  );
};

export default EditUserModal;
