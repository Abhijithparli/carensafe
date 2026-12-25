import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { AlertCircle, Loader2, Settings, Truck } from "lucide-react";
import { useGetShippingSettings, useUpdateShippingSettings } from "../../../hooks/Admin/SettingsHooks";
import { usePageTitle } from "../../../hooks/common/usePageTitle";
import { getErrorMessage } from "../../../utils/errorMessage";
import { ADMIN_INPUT, ADMIN_LABEL, ADMIN_PRIMARY_BUTTON } from "../../../components/Admin/Orders/adminOrderStyles";
import DefaultSponsorCard from "../../../components/Admin/Settings/DefaultSponsorCard";

// Inputs are text; empty optional fields turn that free-shipping rule off. Same limits as admin.settings.validation.js.
const money = /^\d+(\.\d{1,2})?$/;
const schema = z.object({
  shippingFee: z
    .string()
    .trim()
    .min(1, "Shipping fee is required")
    .regex(money, "Enter an amount like 50 or 49.50")
    .refine((value) => Number(value) <= 10000, "At most ₹10,000"),
  freeShippingMinQty: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d+$/.test(value), "Enter a whole number")
    .refine((value) => value === "" || (Number(value) >= 1 && Number(value) <= 1000), "Between 1 and 1,000"),
  freeShippingMinAmount: z
    .string()
    .trim()
    .refine((value) => value === "" || money.test(value), "Enter an amount like 399")
    .refine((value) => value === "" || (Number(value) >= 1 && Number(value) <= 1000000), "Between ₹1 and ₹10,00,000"),
});

const toForm = (settings) => ({
  shippingFee: settings?.shippingFee != null ? String(settings.shippingFee) : "50",
  freeShippingMinQty: settings?.freeShippingMinQty != null ? String(settings.freeShippingMinQty) : "",
  freeShippingMinAmount: settings?.freeShippingMinAmount != null ? String(settings.freeShippingMinAmount) : "",
});

const toPayload = (values) => ({
  shippingFee: Number(values.shippingFee),
  freeShippingMinQty: values.freeShippingMinQty === "" ? null : Number(values.freeShippingMinQty),
  freeShippingMinAmount: values.freeShippingMinAmount === "" ? null : Number(values.freeShippingMinAmount),
});

const Field = ({ id, label, prefix, error, hint, children }) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className={ADMIN_LABEL}>
      {label}
    </label>
    <div className="relative">
      {prefix && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-semibold text-slate-400">{prefix}</span>}
      {children}
    </div>
    {error ? (
      <p id={`${id}-error`} className="text-[12px] font-semibold text-rose-500">
        {error}
      </p>
    ) : (
      <p className="text-[12px] text-slate-400">{hint}</p>
    )}
  </div>
);

const ShippingSettingsCard = ({ settings }) => {
  const mutation = useUpdateShippingSettings();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({ resolver: zodResolver(schema), mode: "onTouched", defaultValues: toForm(settings) });

  useEffect(() => {
    reset(toForm(settings));
  }, [settings, reset]);

  const onSubmit = (values) =>
    mutation.mutate(toPayload(values), {
      onSuccess: (response) => toast.success(response?.message || "Shipping settings saved"),
    });

  const inputProps = (name, withPrefix) => ({
    id: name,
    inputMode: "decimal",
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    className: `${ADMIN_INPUT} ${withPrefix ? "pl-8!" : ""}`,
    ...register(name),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Truck size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-[16px] font-bold text-slate-800">Shipping</h2>
          <p className="mt-0.5 text-[13px] text-slate-500">
            One flat fee per order, charged when at least one item has its shipping fee on (Products › Shipping fee). The order ships free once
            either rule below is met. Only pads count toward the rules: a razor-only order always pays the fee, and any combo pack ships
            free. Leave a rule empty to turn it off. Orders already placed keep their charge.
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
        <Field id="shippingFee" label="Shipping fee" prefix="₹" error={errors.shippingFee?.message} hint="Per order. 0 makes every order free.">
          <input {...inputProps("shippingFee", true)} />
        </Field>
        <Field
          id="freeShippingMinQty"
          label="Free from quantity"
          error={errors.freeShippingMinQty?.message}
          hint="Pad packs in the cart (razors don't count). Empty: off."
        >
          <input {...inputProps("freeShippingMinQty", false)} inputMode="numeric" />
        </Field>
        <Field
          id="freeShippingMinAmount"
          label="Free from order value"
          prefix="₹"
          error={errors.freeShippingMinAmount?.message}
          hint="Value of the pads in the cart. Empty: off."
        >
          <input {...inputProps("freeShippingMinAmount", true)} />
        </Field>
      </div>

      {mutation.isError && (
        <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl bg-rose-50 px-4 py-3 text-[13px] font-semibold text-rose-600">
          <AlertCircle size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
          {getErrorMessage(mutation.error, "Couldn't save the shipping settings.")}
        </div>
      )}

      <div className="mt-6 flex justify-end">
        <button type="submit" disabled={!isDirty || mutation.isPending} className={`${ADMIN_PRIMARY_BUTTON} w-full sm:w-auto`}>
          {mutation.isPending && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          Save shipping
        </button>
      </div>
    </form>
  );
};

const AdminSettingsPage = () => {
  usePageTitle("Admin · Settings");
  const { data, isLoading, isError, refetch } = useGetShippingSettings();

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <Settings size={24} className="text-indigo-600" aria-hidden="true" />
        <div>
          <h1 className="text-[24px] font-bold leading-tight tracking-tight text-slate-900">Settings</h1>
          <p className="text-[13px] text-slate-500">Store-wide settings. Changes apply right away and are recorded in the audit log.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center rounded-2xl border border-slate-100 bg-white py-16 shadow-sm">
          <Loader2 size={28} className="animate-spin text-indigo-500" aria-label="Loading settings" />
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50 py-10 text-center">
          <p className="text-[14px] font-semibold text-rose-600">Couldn&apos;t load the settings.</p>
          <button type="button" onClick={() => refetch()} className="rounded-xl bg-white px-4 py-2 text-[13px] font-bold text-rose-600 shadow-sm hover:bg-rose-100">
            Try again
          </button>
        </div>
      ) : (
        <ShippingSettingsCard settings={data?.data} />
      )}

      <div className="mt-6">
        <DefaultSponsorCard />
      </div>
    </div>
  );
};

export default AdminSettingsPage;
