import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { AlertTriangle, Check, Copy, Eye, EyeOff, Landmark, Loader2, Pencil, Trash2 } from "lucide-react";
import ConfirmDialog from "../../common/ConfirmDialog";
import {
  useDeletePayoutAccount,
  useGetPayoutAccount,
  useRevealPayoutAccountNumber,
  useSavePayoutAccount,
} from "../../../hooks/Admin/NetworkHooks";
import { getErrorMessage } from "../../../utils/errorMessage";

const DARK_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-[13px] font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/40";
const LIGHT_BUTTON =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-100 px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/40";
const SMALL_BUTTON =
  "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/40";
const INPUT =
  "h-11 w-full rounded-xl border px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-400/15";
const LABEL = "text-[12px] font-semibold uppercase tracking-wide text-slate-500";

// Same rules as payoutAccountSchema in backend/src/middlewares/network.validation.js
const digitsOnly = (value) => value.replace(/\s/g, "");
const schema = z
  .object({
    accountHolderName: z
      .string()
      .trim()
      .min(2, "Enter the account holder's name.")
      .max(100, "The name can be up to 100 characters.")
      .regex(/^[A-Za-z][A-Za-z .'&-]*$/, "Use the name as the bank has it (letters, spaces, . ' & -)."),
    accountNumber: z
      .string()
      .transform(digitsOnly)
      .pipe(z.string().min(1, "Enter the account number.").regex(/^\d{9,18}$/, "Account numbers are 9 to 18 digits.")),
    confirmAccountNumber: z.string().transform(digitsOnly).pipe(z.string().min(1, "Enter the account number again.")),
    ifsc: z
      .string()
      .trim()
      .toUpperCase()
      .pipe(z.string().min(1, "Enter the IFSC.").regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "An IFSC is 11 characters, like SBIN0001234.")),
    bankName: z.string().trim().max(100, "The bank name can be up to 100 characters."),
    branch: z.string().trim().max(100, "The branch can be up to 100 characters."),
  })
  .refine((data) => data.accountNumber === data.confirmAccountNumber, {
    message: "The account numbers don't match.",
    path: ["confirmAccountNumber"],
  });

const formatDate = (value) => new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const personName = (person) => [person?.firstName, person?.lastName].filter(Boolean).join(" ");

const Field = ({ label, error, children }) => (
  <label className="flex flex-col gap-1.5">
    <span className={LABEL}>{label}</span>
    {children}
    {error && <span className="text-[12px] font-medium text-rose-600">{error.message}</span>}
  </label>
);

const PayoutAccountForm = ({ userId, account, onDone }) => {
  const save = useSavePayoutAccount();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: {
      accountHolderName: account?.accountHolderName || "",
      accountNumber: "",
      confirmAccountNumber: "",
      ifsc: account?.ifsc || "",
      bankName: account?.bankName || "",
      branch: account?.branch || "",
    },
  });
  const inputClass = (field) => `${INPUT} ${errors[field] ? "border-rose-300" : "border-slate-200 focus:border-slate-400"}`;

  const onSubmit = (data) =>
    save.mutate(
      { userId, ...data },
      {
        onSuccess: () => {
          toast.success("Bank details saved");
          onDone();
        },
        onError: (error) => toast.error(getErrorMessage(error, "Couldn't save the bank details.")),
      }
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-3 flex flex-col gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-4" noValidate>
      {account && (
        <p className="text-[12.5px] text-slate-500">Enter the full account number again to change any detail (it's stored encrypted and never pre-filled).</p>
      )}
      <Field label="Account holder name" error={errors.accountHolderName}>
        <input {...register("accountHolderName")} autoComplete="off" className={inputClass("accountHolderName")} />
      </Field>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Account number" error={errors.accountNumber}>
          <input {...register("accountNumber")} inputMode="numeric" autoComplete="off" spellCheck={false} className={`${inputClass("accountNumber")} font-mono`} />
        </Field>
        <Field label="Confirm account number" error={errors.confirmAccountNumber}>
          <input
            {...register("confirmAccountNumber")}
            inputMode="numeric"
            autoComplete="off"
            spellCheck={false}
            onPaste={(event) => event.preventDefault()}
            className={`${inputClass("confirmAccountNumber")} font-mono`}
          />
        </Field>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Field label="IFSC" error={errors.ifsc}>
          <input {...register("ifsc")} maxLength={11} autoComplete="off" spellCheck={false} placeholder="SBIN0001234" className={`${inputClass("ifsc")} font-mono uppercase`} />
        </Field>
        <Field label="Bank (optional)" error={errors.bankName}>
          <input {...register("bankName")} autoComplete="off" className={inputClass("bankName")} />
        </Field>
        <Field label="Branch (optional)" error={errors.branch}>
          <input {...register("branch")} autoComplete="off" className={inputClass("branch")} />
        </Field>
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onDone} disabled={save.isPending} className={LIGHT_BUTTON}>
          Cancel
        </button>
        <button type="submit" disabled={save.isPending} className={DARK_BUTTON}>
          {save.isPending && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
          Save bank details
        </button>
      </div>
    </form>
  );
};

const Row = ({ label, children }) => (
  <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
    <dt className="w-32 flex-shrink-0 text-[12px] font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
    <dd className="flex min-w-0 flex-wrap items-center gap-1 text-[13.5px] text-slate-800">{children}</dd>
  </div>
);

const useCopy = () => {
  const [copied, setCopied] = useState(null);
  const copy = async (text, what) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error("Couldn't copy; select it instead.");
    }
  };
  return { copied, copy };
};

/**
 * A network member's bank details for level-bonus payouts (admins only). The account number shows as its last 4 digits;
 * "Show" fetches the full number (recorded in the audit log) and "Hide" forgets it. editable: add / edit / delete
 * (member panel › Manage); read-only on Bonus payouts' "Mark as paid".
 */
const PayoutAccountSection = ({ userId, memberFirstName, editable = false }) => {
  const { data, isLoading, isError, refetch } = useGetPayoutAccount(userId);
  const reveal = useRevealPayoutAccountNumber();
  const remove = useDeletePayoutAccount();
  const [fullNumber, setFullNumber] = useState(null);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { copied, copy } = useCopy();

  const account = data?.data?.account || null;
  const configured = data?.data?.configured !== false;

  if (isLoading) {
    return (
      <div role="status" className="flex items-center gap-2 py-3 text-[13px] text-slate-500">
        <Loader2 size={16} className="animate-spin" aria-hidden="true" /> Loading bank details…
      </div>
    );
  }
  if (isError) {
    return (
      <p className="py-2 text-[13px] text-rose-600">
        Couldn't load the bank details.{" "}
        <button type="button" onClick={() => refetch()} className="font-semibold underline">
          Try again
        </button>
      </p>
    );
  }

  const notConfigured = !configured && (
    <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-3 text-[12.5px] text-amber-800">
      <AlertTriangle size={15} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
      Bank details can't be saved or shown until PAYOUT_DETAILS_KEY is set on the server.
    </p>
  );

  if (editing) {
    return (
      <>
        {notConfigured}
        <PayoutAccountForm userId={userId} account={account} onDone={() => setEditing(false)} />
      </>
    );
  }

  if (!account) {
    return (
      <div className="flex flex-col gap-3">
        {notConfigured}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-[13px] text-slate-500">
            <Landmark size={16} className="flex-shrink-0 text-slate-300" aria-hidden="true" />
            {editable
              ? `No bank details for ${memberFirstName || "this member"} yet.`
              : "No bank details yet. Add them in Network › the member › Manage."}
          </p>
          {editable && (
            <button type="button" onClick={() => setEditing(true)} disabled={!configured} className={`${LIGHT_BUTTON} flex-shrink-0`}>
              <Landmark size={15} aria-hidden="true" /> Add bank details
            </button>
          )}
        </div>
      </div>
    );
  }

  const showFull = () =>
    reveal.mutate(userId, {
      onSuccess: (response) => setFullNumber(response.data.accountNumber),
      onError: (error) => toast.error(getErrorMessage(error, "Couldn't show the account number.")),
    });

  return (
    <div className="flex flex-col gap-3">
      {notConfigured}
      <dl className="flex flex-col gap-2.5 rounded-2xl border border-slate-100 bg-white p-4">
        <Row label="Holder">{account.accountHolderName}</Row>
        <Row label="Account no.">
          <span className="font-mono tracking-wider">{fullNumber || `•••• ${account.accountNumberLast4}`}</span>
          {fullNumber ? (
            <>
              <button type="button" onClick={() => copy(fullNumber, "number")} className={SMALL_BUTTON}>
                {copied === "number" ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                {copied === "number" ? "Copied" : "Copy"}
              </button>
              <button type="button" onClick={() => setFullNumber(null)} className={SMALL_BUTTON}>
                <EyeOff size={13} aria-hidden="true" /> Hide
              </button>
            </>
          ) : (
            <button type="button" onClick={showFull} disabled={reveal.isPending || !configured} className={SMALL_BUTTON}>
              {reveal.isPending ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <Eye size={13} aria-hidden="true" />}
              Show
            </button>
          )}
        </Row>
        <Row label="IFSC">
          <span className="font-mono">{account.ifsc}</span>
          <button type="button" onClick={() => copy(account.ifsc, "ifsc")} className={SMALL_BUTTON} aria-label="Copy IFSC">
            {copied === "ifsc" ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          </button>
        </Row>
        {account.bankName && <Row label="Bank">{account.bankName}</Row>}
        {account.branch && <Row label="Branch">{account.branch}</Row>}
        <p className="pt-1 text-[12px] text-slate-400">
          Updated {formatDate(account.updatedAt)}
          {account.updatedBy && personName(account.updatedBy) ? ` by ${personName(account.updatedBy)}` : ""}. Showing the full number is
          recorded in the audit log.
        </p>
      </dl>
      {editable && (
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setConfirmDelete(true)} className={`${LIGHT_BUTTON} text-rose-600`}>
            <Trash2 size={15} aria-hidden="true" /> Delete
          </button>
          <button type="button" onClick={() => setEditing(true)} disabled={!configured} className={LIGHT_BUTTON}>
            <Pencil size={15} aria-hidden="true" /> Edit bank details
          </button>
        </div>
      )}
      <ConfirmDialog
        open={confirmDelete}
        title="Delete these bank details?"
        description={`You'll need to add ${memberFirstName ? `${memberFirstName}'s` : "the member's"} bank details again before paying them by bank transfer.`}
        confirmLabel="Delete"
        tone="danger"
        isPending={remove.isPending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() =>
          remove.mutate(userId, {
            onSuccess: () => {
              setFullNumber(null);
              toast.success("Bank details deleted");
            },
            onError: (error) => toast.error(getErrorMessage(error, "Couldn't delete the bank details.")),
            onSettled: () => setConfirmDelete(false),
          })
        }
      />
    </div>
  );
};

export default PayoutAccountSection;
